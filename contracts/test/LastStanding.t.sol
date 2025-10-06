// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Test.sol";
import "../src/LastStanding.sol";
import "../src/ILastStanding.sol";

// Mock USDC token for testing
contract MockUSDC {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    
    uint8 public constant decimals = 6;
    string public constant name = "USD Coin";
    string public constant symbol = "USDC";
    
    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }
    
    function transfer(address to, uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }
    
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(balanceOf[from] >= amount, "Insufficient balance");
        require(allowance[from][msg.sender] >= amount, "Insufficient allowance");
        
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        allowance[from][msg.sender] -= amount;
        return true;
    }
    
    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        return true;
    }
}

// Mock VRF Coordinator for testing
contract MockVRFCoordinator {
    uint256 private requestCounter = 1;
    
    function requestRandomWords(
        bytes32,
        uint64,
        uint16,
        uint32,
        uint32
    ) external returns (uint256) {
        uint256 requestId = requestCounter++;
        
        // Simulate VRF response after a short delay
        uint256[] memory randomWords = new uint256[](1);
        randomWords[0] = uint256(keccak256(abi.encodePacked(block.timestamp, requestId)));
        
        // Call fulfillRandomWords on the requesting contract
        LastStanding(msg.sender).rawFulfillRandomWords(requestId, randomWords);
        
        return requestId;
    }
}

contract LastStandingTest is Test {
    LastStanding public game;
    MockUSDC public usdc;
    MockVRFCoordinator public vrfCoordinator;
    
    address public owner = address(0x1);
    address public player1 = address(0x2);
    address public player2 = address(0x3);
    address public player3 = address(0x4);
    
    uint64 constant SUBSCRIPTION_ID = 1;
    bytes32 constant KEY_HASH = bytes32(uint256(1));
    
    function setUp() public {
        // Deploy mock contracts
        usdc = new MockUSDC();
        vrfCoordinator = new MockVRFCoordinator();
        
        // Deploy game contract
        vm.prank(owner);
        game = new LastStanding(
            address(usdc),
            address(vrfCoordinator),
            SUBSCRIPTION_ID,
            KEY_HASH
        );
        
        // Mint USDC to players
        usdc.mint(player1, 1000e6); // 1000 USDC
        usdc.mint(player2, 1000e6);
        usdc.mint(player3, 1000e6);
    }
    
    function testInitialState() public {
        ILastStanding.Round memory round = game.getCurrentRound();
        
        assertEq(round.roundId, 1);
        assertEq(round.status, 1); // Active
        assertEq(round.totalPool, 0);
        assertEq(round.eliminatedNumbers.length, 0);
        
        uint256[] memory availableNumbers = game.getAvailableNumbers(1);
        assertEq(availableNumbers.length, 24);
        
        assertEq(game.getTotalNumbers(), 24);
        assertEq(game.getMinBetAmount(), 1e6); // 1 USDC
        assertEq(game.getMaxBetAmount(), 500e6); // 500 USDC
    }
    
    function testPlaceBet() public {
        uint256 betAmount = 10e6; // 10 USDC
        uint256 number = 5;
        
        // Approve USDC spending
        vm.prank(player1);
        usdc.approve(address(game), betAmount);
        
        // Place bet
        vm.prank(player1);
        game.placeBet(number, betAmount);
        
        // Check round state
        ILastStanding.Round memory round = game.getCurrentRound();
        assertEq(round.totalPool, betAmount);
        
        // Check user bets
        ILastStanding.Bet[] memory userBets = game.getUserBets(player1, 1);
        assertEq(userBets.length, 1);
        assertEq(userBets[0].number, number);
        assertEq(userBets[0].amount, betAmount);
        assertEq(userBets[0].status, 0); // Active
        
        // Check available numbers
        uint256[] memory availableNumbers = game.getAvailableNumbers(1);
        assertEq(availableNumbers.length, 23); // One number taken
        
        // Check USDC balance
        assertEq(usdc.balanceOf(player1), 990e6); // 1000 - 10
        assertEq(usdc.balanceOf(address(game)), betAmount);
    }
    
    function testCannotBetOnTakenNumber() public {
        uint256 betAmount = 10e6;
        uint256 number = 5;
        
        // Player1 places bet
        vm.prank(player1);
        usdc.approve(address(game), betAmount);
        vm.prank(player1);
        game.placeBet(number, betAmount);
        
        // Player2 tries to bet on same number
        vm.prank(player2);
        usdc.approve(address(game), betAmount);
        vm.prank(player2);
        vm.expectRevert("Number already taken");
        game.placeBet(number, betAmount);
    }
    
    function testCannotBetWithInsufficientAmount() public {
        uint256 betAmount = 0.5e6; // 0.5 USDC (below minimum)
        
        vm.prank(player1);
        usdc.approve(address(game), betAmount);
        vm.prank(player1);
        vm.expectRevert("Invalid bet amount");
        game.placeBet(1, betAmount);
    }
    
    function testCannotBetWithExcessiveAmount() public {
        uint256 betAmount = 600e6; // 600 USDC (above maximum)
        
        vm.prank(player1);
        usdc.approve(address(game), betAmount);
        vm.prank(player1);
        vm.expectRevert("Invalid bet amount");
        game.placeBet(1, betAmount);
    }
    
    function testMultipleBets() public {
        uint256 betAmount = 10e6;
        
        // Multiple players place bets
        vm.prank(player1);
        usdc.approve(address(game), betAmount);
        vm.prank(player1);
        game.placeBet(1, betAmount);
        
        vm.prank(player2);
        usdc.approve(address(game), betAmount);
        vm.prank(player2);
        game.placeBet(2, betAmount);
        
        vm.prank(player3);
        usdc.approve(address(game), betAmount);
        vm.prank(player3);
        game.placeBet(3, betAmount);
        
        // Check round state
        ILastStanding.Round memory round = game.getCurrentRound();
        assertEq(round.totalPool, betAmount * 3);
        
        // Check available numbers
        uint256[] memory availableNumbers = game.getAvailableNumbers(1);
        assertEq(availableNumbers.length, 21); // 24 - 3 taken
    }
    
    function testEliminateNumber() public {
        uint256 betAmount = 10e6;
        
        // Place some bets first
        vm.prank(player1);
        usdc.approve(address(game), betAmount);
        vm.prank(player1);
        game.placeBet(1, betAmount);
        
        vm.prank(player2);
        usdc.approve(address(game), betAmount);
        vm.prank(player2);
        game.placeBet(2, betAmount);
        
        // Fast forward to elimination time
        ILastStanding.Round memory round = game.getCurrentRound();
        vm.warp(round.nextEliminationTime);
        
        // Eliminate a number
        game.eliminateNumber();
        
        // Check that a number was eliminated
        round = game.getCurrentRound();
        assertEq(round.eliminatedNumbers.length, 1);
        
        // Check available numbers decreased
        uint256[] memory availableNumbers = game.getAvailableNumbers(1);
        assertEq(availableNumbers.length, 22); // 24 - 1 eliminated - 1 taken by remaining player
    }
    
    function testCannotEliminateBeforeTime() public {
        vm.expectRevert("Elimination time not reached");
        game.eliminateNumber();
    }
    
    function testWithdrawWinnings() public {
        // This test would require completing a full round
        // For now, we'll test the basic functionality
        
        uint256 winnings = 100e6;
        
        // Simulate winnings (this would normally be set by the contract)
        vm.store(
            address(game),
            keccak256(abi.encode(player1, uint256(8))), // userWinnings mapping slot
            bytes32(winnings)
        );
        
        uint256 initialBalance = usdc.balanceOf(player1);
        
        // Mint USDC to contract for payout
        usdc.mint(address(game), winnings);
        
        // Withdraw winnings
        vm.prank(player1);
        game.withdrawWinnings();
        
        // Check balance increased
        assertEq(usdc.balanceOf(player1), initialBalance + winnings);
    }
    
    function testPauseUnpause() public {
        // Pause contract
        vm.prank(owner);
        game.pauseContract();
        
        // Try to place bet while paused
        vm.prank(player1);
        usdc.approve(address(game), 10e6);
        vm.prank(player1);
        vm.expectRevert("Pausable: paused");
        game.placeBet(1, 10e6);
        
        // Unpause contract
        vm.prank(owner);
        game.unpauseContract();
        
        // Now bet should work
        vm.prank(player1);
        game.placeBet(1, 10e6);
    }
    
    function testOnlyOwnerFunctions() public {
        // Test that non-owner cannot call owner functions
        vm.prank(player1);
        vm.expectRevert("Ownable: caller is not the owner");
        game.pauseContract();
        
        vm.prank(player1);
        vm.expectRevert("Ownable: caller is not the owner");
        game.updateMinBetAmount(2e6);
        
        vm.prank(player1);
        vm.expectRevert("Ownable: caller is not the owner");
        game.withdrawPlatformFees();
    }
}