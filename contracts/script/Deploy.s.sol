// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Script.sol";
import "../src/LastStanding.sol";

contract DeployScript is Script {
    // Base network addresses
    address constant USDC_BASE = 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913; // USDC on Base
    address constant VRF_COORDINATOR_BASE = 0xd5D517aBE5cF79B7e95eC98dB0f0277788aFF634; // Chainlink VRF Coordinator on Base
    bytes32 constant KEY_HASH_BASE = 0x816bedba8a50b294e5cbd47842baf240c2385f2eaf719edbd4f250a137a8c899; // 200 gwei key hash
    uint64 constant SUBSCRIPTION_ID = 1; // You need to create this on Chainlink VRF

    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        vm.startBroadcast(deployerPrivateKey);

        // Deploy the LastStanding contract
        LastStanding lastStanding = new LastStanding(
            USDC_BASE,
            VRF_COORDINATOR_BASE,
            SUBSCRIPTION_ID,
            KEY_HASH_BASE
        );

        console.log("LastStanding deployed to:", address(lastStanding));
        console.log("USDC Token:", USDC_BASE);
        console.log("VRF Coordinator:", VRF_COORDINATOR_BASE);
        console.log("Subscription ID:", SUBSCRIPTION_ID);

        vm.stopBroadcast();
    }
}