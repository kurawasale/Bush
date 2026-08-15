// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "./IERC20.sol";
import {PumpToken} from "./PumpToken.sol";
import {IZecNativePaymentGateway} from "./IZecNativePaymentGateway.sol";

contract BondingCurveMarket {
    uint256 public constant BPS_DENOMINATOR = 10_000;

    PumpToken public immutable token;
    IERC20 public immutable zecAsset;
    address public immutable creator;
    address public immutable feeVault;
    IZecNativePaymentGateway public immutable nativePaymentGateway;
    bytes32 public immutable zcashInscriptionId;

    uint256 public virtualZecReserve;
    uint256 public virtualTokenReserve;
    uint256 public realZecReserve;
    uint256 public tokensSold;
    uint256 public immutable graduationThresholdZec;
    uint256 public immutable feeBps;
    bool public graduated;

    event Bought(address indexed buyer, uint256 zecIn, uint256 fee, uint256 tokensOut);
    event Sold(address indexed seller, uint256 tokensIn, uint256 fee, uint256 zecOut);
    event Graduated(uint256 zecReserve, uint256 tokensSold);

    constructor(
        PumpToken marketToken,
        IERC20 marketZecAsset,
        address marketCreator,
        address marketFeeVault,
        IZecNativePaymentGateway marketNativePaymentGateway,
        bytes32 marketInscriptionId,
        uint256 initialVirtualZecReserve,
        uint256 initialVirtualTokenReserve,
        uint256 marketGraduationThresholdZec,
        uint256 marketFeeBps
    ) {
        require(address(marketToken) != address(0), "TOKEN_REQUIRED");
        require(address(marketZecAsset) != address(0), "ZEC_ASSET_REQUIRED");
        require(marketCreator != address(0), "CREATOR_REQUIRED");
        require(marketFeeVault != address(0), "FEE_VAULT_REQUIRED");
        require(marketInscriptionId != bytes32(0), "INSCRIPTION_REQUIRED");
        require(initialVirtualZecReserve > 0 && initialVirtualTokenReserve > 0, "BAD_VIRTUAL_RESERVES");
        require(marketGraduationThresholdZec > 0, "THRESHOLD_REQUIRED");
        require(marketFeeBps <= 1_000, "FEE_TOO_HIGH");

        token = marketToken;
        zecAsset = marketZecAsset;
        creator = marketCreator;
        feeVault = marketFeeVault;
        nativePaymentGateway = marketNativePaymentGateway;
        zcashInscriptionId = marketInscriptionId;
        virtualZecReserve = initialVirtualZecReserve;
        virtualTokenReserve = initialVirtualTokenReserve;
        graduationThresholdZec = marketGraduationThresholdZec;
        feeBps = marketFeeBps;
    }

    function quoteBuy(uint256 zecIn) public view returns (uint256 fee, uint256 netZecIn, uint256 tokensOut) {
        require(zecIn > 0, "ZEC_IN_REQUIRED");
        fee = (zecIn * feeBps) / BPS_DENOMINATOR;
        netZecIn = zecIn - fee;
        uint256 k = virtualZecReserve * virtualTokenReserve;
        uint256 newZecReserve = virtualZecReserve + netZecIn;
        uint256 newTokenReserve = k / newZecReserve;
        tokensOut = virtualTokenReserve - newTokenReserve;
    }

    function quoteSell(uint256 tokensIn) public view returns (uint256 fee, uint256 grossZecOut, uint256 zecOut) {
        require(tokensIn > 0, "TOKENS_IN_REQUIRED");
        uint256 k = virtualZecReserve * virtualTokenReserve;
        uint256 newTokenReserve = virtualTokenReserve + tokensIn;
        uint256 newZecReserve = k / newTokenReserve;
        grossZecOut = virtualZecReserve - newZecReserve;
        fee = (grossZecOut * feeBps) / BPS_DENOMINATOR;
        zecOut = grossZecOut - fee;
    }

    function buy(uint256 zecIn, uint256 minTokensOut) external returns (uint256 tokensOut) {
        require(!graduated, "GRADUATED");
        require(zecAsset.transferFrom(msg.sender, address(this), zecIn), "ZEC_TRANSFER_FAILED");
        return _buyFromReceivedZec(zecIn, minTokensOut);
    }


    function buyWithNativeZecCredit(bytes32 intentId, uint256 minTokensOut) external returns (uint256 tokensOut) {
        require(address(nativePaymentGateway) != address(0), "NATIVE_GATEWAY_DISABLED");
        (address recipient, address creditedZecAsset,, uint256 amount, bool consumed) = nativePaymentGateway.credits(intentId);
        require(recipient == msg.sender, "CREDIT_RECIPIENT");
        require(creditedZecAsset == address(zecAsset), "CREDIT_ZEC_ASSET");
        require(amount > 0, "UNKNOWN_CREDIT");
        require(!consumed, "CREDIT_CONSUMED");

        IZecNativePaymentGateway.Credit memory credit = nativePaymentGateway.consumeCredit(intentId);
        tokensOut = _buyFromReceivedZec(credit.amount, minTokensOut);
    }

    function sell(uint256 tokensIn, uint256 minZecOut) external returns (uint256 zecOut) {
        require(!graduated, "GRADUATED");
        (uint256 fee, uint256 grossZecOut, uint256 quotedZecOut) = quoteSell(tokensIn);
        require(quotedZecOut >= minZecOut, "SLIPPAGE");
        require(realZecReserve >= grossZecOut, "INSUFFICIENT_REAL_ZEC");

        uint256 k = virtualZecReserve * virtualTokenReserve;
        virtualTokenReserve += tokensIn;
        virtualZecReserve = k / virtualTokenReserve;
        realZecReserve -= grossZecOut;
        tokensSold -= tokensIn;
        token.burnFromMarket(msg.sender, tokensIn);

        require(zecAsset.transfer(msg.sender, quotedZecOut), "ZEC_TRANSFER_FAILED");
        if (fee > 0) require(zecAsset.transfer(feeVault, fee), "FEE_TRANSFER_FAILED");

        emit Sold(msg.sender, tokensIn, fee, quotedZecOut);
        return quotedZecOut;
    }

    function _buyFromReceivedZec(uint256 zecIn, uint256 minTokensOut) internal returns (uint256 tokensOut) {
        require(!graduated, "GRADUATED");
        (uint256 fee, uint256 netZecIn, uint256 quotedTokensOut) = quoteBuy(zecIn);
        require(quotedTokensOut >= minTokensOut, "SLIPPAGE");

        if (fee > 0) require(zecAsset.transfer(feeVault, fee), "FEE_TRANSFER_FAILED");

        uint256 k = virtualZecReserve * virtualTokenReserve;
        virtualZecReserve += netZecIn;
        virtualTokenReserve = k / virtualZecReserve;
        realZecReserve += netZecIn;
        tokensSold += quotedTokensOut;
        token.mintFromMarket(msg.sender, quotedTokensOut);

        emit Bought(msg.sender, zecIn, fee, quotedTokensOut);
        _graduateIfReady();
        return quotedTokensOut;
    }

    function _graduateIfReady() internal {
        if (!graduated && realZecReserve >= graduationThresholdZec) {
            graduated = true;
            emit Graduated(realZecReserve, tokensSold);
        }
    }
}
