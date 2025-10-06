// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Script.sol";
import "../src/LastStanding.sol";

contract DeployScript is Script {
    // Base Sepolia Testnet addresses
    address constant USDC_BASE_SEPOLIA = 0x036CbD53842c5426634e7929541eC2318f3dCF7e; // Base Sepolia USDC
    address constant VRF_COORDINATOR_BASE_SEPOLIA = 0x4B09E658eD251BcaFEEbBc69400383d49F344AcE;
    bytes32 constant KEY_HASH_BASE_SEPOLIA = 0x816bedba8a50b294e5cbd47842baf240c2385f2eaf719edbd4f250a137a8c899;
    
    // Base Mainnet addresses (for production)
    address constant USDC_BASE_MAINNET = 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913; // Base Mainnet USDC
    address constant VRF_COORDINATOR_BASE_MAINNET = 0x4B09E658eD251BcaFEEbBc69400383d49F344AcE;
    bytes32 constant KEY_HASH_BASE_MAINNET = 0x816bedba8a50b294e5cbd47842baf240c2385f2eaf719edbd4f250a137a8c899;

    // Default configuration
    uint256 constant MIN_BET_AMOUNT = 1e6; // 1 USDC (6 decimals)
    uint256 constant MAX_BET_AMOUNT = 1000e6; // 1000 USDC
    uint256 constant PLATFORM_FEE_RATE = 200; // 2% in basis points

    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        uint64 subscriptionId = uint64(vm.envUint("VRF_SUBSCRIPTION_ID"));
        
        // Determine network and use appropriate addresses
        bool isMainnet = block.chainid == 8453; // Base mainnet
        address usdcToken = isMainnet ? USDC_BASE_MAINNET : USDC_BASE_SEPOLIA;
        address vrfCoordinator = isMainnet ? VRF_COORDINATOR_BASE_MAINNET : VRF_COORDINATOR_BASE_SEPOLIA;
        bytes32 keyHash = isMainnet ? KEY_HASH_BASE_MAINNET : KEY_HASH_BASE_SEPOLIA;

        vm.startBroadcast(deployerPrivateKey);

        LastStanding lastStanding = new LastStanding(
            usdcToken,
            vrfCoordinator,
            subscriptionId,
            keyHash,
            MIN_BET_AMOUNT,
            MAX_BET_AMOUNT,
            PLATFORM_FEE_RATE
        );

        // Create initial round
        lastStanding.createRound(1 hours);

        vm.stopBroadcast();

        console.log("LastStanding deployed to:", address(lastStanding));
        console.log("Network:", isMainnet ? "Base Mainnet" : "Base Sepolia");
        console.log("USDC Token:", usdcToken);
        console.log("VRF Coordinator:", vrfCoordinator);
        console.log("Subscription ID:", subscriptionId);
    }
}