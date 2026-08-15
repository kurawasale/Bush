// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "./IERC20.sol";

/// @notice Records native-ZEC payment credits proven by an external Zcash watcher set.
/// @dev This is the unavoidable boundary between Zcash L1 payments and EVM execution.
contract ZecNativePaymentGateway {
    struct Credit {
        address recipient;
        address zecAsset;
        bytes32 zcashTxid;
        uint256 amount;
        bool consumed;
    }

    address public attestor;
    mapping(bytes32 => Credit) public credits;

    event AttestorChanged(address indexed oldAttestor, address indexed newAttestor);
    event NativeZecPaymentCredited(bytes32 indexed intentId, bytes32 indexed zcashTxid, address indexed recipient, address zecAsset, uint256 amount);
    event NativeZecPaymentConsumed(bytes32 indexed intentId, address indexed consumer);

    modifier onlyAttestor() {
        require(msg.sender == attestor, "ONLY_ATTESTOR");
        _;
    }

    constructor(address initialAttestor) {
        require(initialAttestor != address(0), "ATTESTOR_REQUIRED");
        attestor = initialAttestor;
    }

    function setAttestor(address newAttestor) external onlyAttestor {
        require(newAttestor != address(0), "ATTESTOR_REQUIRED");
        emit AttestorChanged(attestor, newAttestor);
        attestor = newAttestor;
    }

    function creditNativeZecPayment(
        bytes32 intentId,
        bytes32 zcashTxid,
        address recipient,
        address zecAsset,
        uint256 amount
    ) external onlyAttestor {
        require(intentId != bytes32(0), "INTENT_REQUIRED");
        require(zcashTxid != bytes32(0), "ZCASH_TX_REQUIRED");
        require(recipient != address(0), "RECIPIENT_REQUIRED");
        require(zecAsset != address(0), "ZEC_ASSET_REQUIRED");
        require(amount > 0, "AMOUNT_REQUIRED");
        require(credits[intentId].amount == 0, "ALREADY_CREDITED");

        credits[intentId] = Credit({
            recipient: recipient,
            zecAsset: zecAsset,
            zcashTxid: zcashTxid,
            amount: amount,
            consumed: false
        });

        emit NativeZecPaymentCredited(intentId, zcashTxid, recipient, zecAsset, amount);
    }

    function consumeCredit(bytes32 intentId) external returns (Credit memory credit) {
        credit = credits[intentId];
        require(credit.amount > 0, "UNKNOWN_CREDIT");
        require(!credit.consumed, "CREDIT_CONSUMED");

        credits[intentId].consumed = true;
        require(IERC20(credit.zecAsset).transfer(msg.sender, credit.amount), "ZEC_ASSET_TRANSFER_FAILED");
        emit NativeZecPaymentConsumed(intentId, msg.sender);
    }
}
