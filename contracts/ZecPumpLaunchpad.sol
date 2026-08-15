// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "./IERC20.sol";
import {PumpToken} from "./PumpToken.sol";
import {BondingCurveMarket} from "./BondingCurveMarket.sol";
import {IZecNativePaymentGateway} from "./IZecNativePaymentGateway.sol";

/// @notice Factory for Zcash-inscription-anchored Pump-style markets.
/// @dev The configured zecAsset is the ZEC-denominated asset used for buy/sell settlement.
contract ZecPumpLaunchpad {
    struct Launch {
        address creator;
        address token;
        address market;
        address zecAsset;
        bytes32 zcashInscriptionId;
        string ticker;
        string metadataUri;
        bool exists;
    }

    address public feeVault;
    IZecNativePaymentGateway public nativePaymentGateway;
    uint256 public launchCount;
    uint256 public defaultFeeBps = 100;
    mapping(uint256 => Launch) public launches;
    mapping(bytes32 => uint256) public launchByInscription;

    event Launched(
        uint256 indexed launchId,
        address indexed creator,
        bytes32 indexed zcashInscriptionId,
        address token,
        address market,
        string ticker
    );

    constructor(address initialFeeVault, IZecNativePaymentGateway initialNativePaymentGateway) {
        require(initialFeeVault != address(0), "FEE_VAULT_REQUIRED");
        feeVault = initialFeeVault;
        nativePaymentGateway = initialNativePaymentGateway;
    }

    function launch(
        address zecAsset,
        bytes32 zcashInscriptionId,
        string calldata name,
        string calldata ticker,
        string calldata metadataUri,
        uint256 maxSupply,
        uint256 virtualZecReserve,
        uint256 virtualTokenReserve,
        uint256 graduationThresholdZec
    ) external returns (uint256 launchId, address token, address market) {
        require(zecAsset != address(0), "ZEC_ASSET_REQUIRED");
        require(zcashInscriptionId != bytes32(0), "INSCRIPTION_REQUIRED");
        require(launchByInscription[zcashInscriptionId] == 0, "INSCRIPTION_USED");

        PumpToken pumpToken = new PumpToken(name, ticker, maxSupply, address(this));
        BondingCurveMarket curve = new BondingCurveMarket({
            marketToken: pumpToken,
            marketZecAsset: IERC20(zecAsset),
            marketCreator: msg.sender,
            marketFeeVault: feeVault,
            marketNativePaymentGateway: nativePaymentGateway,
            marketInscriptionId: zcashInscriptionId,
            initialVirtualZecReserve: virtualZecReserve,
            initialVirtualTokenReserve: virtualTokenReserve,
            marketGraduationThresholdZec: graduationThresholdZec,
            marketFeeBps: defaultFeeBps
        });
        pumpToken.setMarket(address(curve));

        launchId = ++launchCount;
        token = address(pumpToken);
        market = address(curve);
        launches[launchId] = Launch({
            creator: msg.sender,
            token: token,
            market: market,
            zecAsset: zecAsset,
            zcashInscriptionId: zcashInscriptionId,
            ticker: ticker,
            metadataUri: metadataUri,
            exists: true
        });
        launchByInscription[zcashInscriptionId] = launchId;

        emit Launched(launchId, msg.sender, zcashInscriptionId, token, market, ticker);
    }
}
