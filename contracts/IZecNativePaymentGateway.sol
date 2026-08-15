// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IZecNativePaymentGateway {
    struct Credit {
        address recipient;
        address zecAsset;
        bytes32 zcashTxid;
        uint256 amount;
        bool consumed;
    }

    function credits(bytes32 intentId) external view returns (address recipient, address zecAsset, bytes32 zcashTxid, uint256 amount, bool consumed);
    function consumeCredit(bytes32 intentId) external returns (Credit memory credit);
}
