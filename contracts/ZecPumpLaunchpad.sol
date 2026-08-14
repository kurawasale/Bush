// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Minimal EVM-side skeleton for a Zcash-inscription-anchored launchpad.
/// @dev ZEC enters this layer through an adapter token (zZEC/wZEC) supplied by deployment.
contract ZecPumpLaunchpad {
    struct Launch {
        address creator;
        address zecAsset;
        bytes32 zcashInscriptionId;
        string ticker;
        string metadataUri;
        uint256 virtualZecReserve;
        uint256 virtualTokenReserve;
        uint256 realZecReserve;
        uint256 tokensSold;
        uint256 graduationThresholdZec;
        bool graduated;
    }

    uint256 public launchCount;
    mapping(uint256 => Launch) public launches;

    event Launched(uint256 indexed launchId, address indexed creator, bytes32 indexed zcashInscriptionId, string ticker);
    event Bought(uint256 indexed launchId, address indexed buyer, uint256 zecIn, uint256 tokensOut);
    event Sold(uint256 indexed launchId, address indexed seller, uint256 tokensIn, uint256 zecOut);
    event Graduated(uint256 indexed launchId, uint256 zecReserve, uint256 tokensSold);

    function launch(
        address zecAsset,
        bytes32 zcashInscriptionId,
        string calldata ticker,
        string calldata metadataUri,
        uint256 virtualZecReserve,
        uint256 virtualTokenReserve,
        uint256 graduationThresholdZec
    ) external returns (uint256 launchId) {
        require(zecAsset != address(0), "ZEC_ASSET_REQUIRED");
        require(zcashInscriptionId != bytes32(0), "INSCRIPTION_REQUIRED");
        require(virtualZecReserve > 0 && virtualTokenReserve > 0, "BAD_VIRTUAL_RESERVES");

        launchId = ++launchCount;
        launches[launchId] = Launch({
            creator: msg.sender,
            zecAsset: zecAsset,
            zcashInscriptionId: zcashInscriptionId,
            ticker: ticker,
            metadataUri: metadataUri,
            virtualZecReserve: virtualZecReserve,
            virtualTokenReserve: virtualTokenReserve,
            realZecReserve: 0,
            tokensSold: 0,
            graduationThresholdZec: graduationThresholdZec,
            graduated: false
        });

        emit Launched(launchId, msg.sender, zcashInscriptionId, ticker);
    }
}
