// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@chainlink/contracts/src/v0.8/interfaces/VRFCoordinatorV2Interface.sol";
import "@chainlink/contracts/src/v0.8/VRFConsumerBaseV2.sol";
import "./ILastStanding.sol";

/**
 * @title LastStanding
 * @dev A provably fair elimination game where players bet on numbers and the last remaining number wins
 * @notice Uses Chainlink VRF for fair random number elimination and USDC for payments on Base network
 */
contract LastStanding is 
    ILastStanding, 
    ReentrancyGuard, 
    Pausable, 
    Ownable, 
    VRFConsumerBaseV2 
{
    using SafeERC20 for IERC20;

    // Constants
    uint256 public constant TOTAL_NUMBERS = 24;
    uint256 public constant ELIMINATION_INTERVAL = 1 hours;
    uint256 public constant PLATFORM_FEE_PERCENT = 200; // 2% (basis points)
    uint256 public constant MAX_FEE_PERCENT = 1000; // 10% max
    
    // USDC token contract (Base network)
    IERC20 public immutable usdcToken;
    
    // Chainlink VRF variables
    VRFCoordinatorV2Interface public immutable vrfCoordinator;
    uint64 public immutable subscriptionId;
    bytes32 public immutable keyHash;
    uint32 public constant CALLBACK_GAS_LIMIT = 100000;
    uint16 public constant REQUEST_CONFIRMATIONS = 3;
    uint32 public constant NUM_WORDS = 1;

    // Game state
    uint256 public currentRoundId;
    uint256 public minBetAmount = 1e6; // 1 USDC (6 decimals)
    uint256 public maxBetAmount = 500e6; // 500 USDC
    uint256 public platformFeePercent = PLATFORM_FEE_PERCENT;
    uint256 public eliminationInterval = ELIMINATION_INTERVAL;
    
    // Storage
    mapping(uint256 => Round) public rounds;
    mapping(uint256 => Bet[]) public roundBets;
    mapping(address => uint256) public userWinnings;
    mapping(uint256 => mapping(uint256 => bool)) public numberTaken; // roundId => number => taken
    mapping(uint256 => mapping(address => uint256[])) public userBetIds; // roundId => user => betIds
    mapping(bytes32 => uint256) public vrfRequestToRound; // VRF request ID to round ID
    
    uint256 public totalBetId;
    uint256 public accumulatedPlatformFees;

    constructor(
        address _usdcToken,
        address _vrfCoordinator,
        uint64 _subscriptionId,
        bytes32 _keyHash
    ) VRFConsumerBaseV2(_vrfCoordinator) {
        require(_usdcToken != address(0), "Invalid USDC token address");
        require(_vrfCoordinator != address(0), "Invalid VRF coordinator address");
        
        usdcToken = IERC20(_usdcToken);
        vrfCoordinator = VRFCoordinatorV2Interface(_vrfCoordinator);
        subscriptionId = _subscriptionId;
        keyHash = _keyHash;
        
        // Start first round
        _startNewRound();
    }

    modifier validRound(uint256 roundId) {
        require(roundId > 0 && roundId <= currentRoundId, "Invalid round ID");
        _;
    }

    modifier activeRound(uint256 roundId) {
        require(rounds[roundId].status == RoundStatus.Active, "Round not active");
        _;
    }

    modifier validNumber(uint256 number) {
        require(number >= 1 && number <= TOTAL_NUMBERS, "Invalid number");
        _;
    }

    // View Functions
    function getCurrentRound() external view override returns (Round memory) {
        return rounds[currentRoundId];
    }

    function getRound(uint256 roundId) external view override validRound(roundId) returns (Round memory) {
        return rounds[roundId];
    }

    function getUserBets(address user, uint256 roundId) external view override validRound(roundId) returns (Bet[] memory) {
        uint256[] memory betIds = userBetIds[roundId][user];
        Bet[] memory userBets = new Bet[](betIds.length);
        
        for (uint256 i = 0; i < betIds.length; i++) {
            userBets[i] = roundBets[roundId][betIds[i]];
        }
        
        return userBets;
    }

    function getAvailableNumbers(uint256 roundId) external view override validRound(roundId) returns (uint256[] memory) {
        Round memory round = rounds[roundId];
        uint256[] memory available = new uint256[](TOTAL_NUMBERS - round.eliminatedNumbers.length);
        uint256 index = 0;
        
        for (uint256 i = 1; i <= TOTAL_NUMBERS; i++) {
            bool isEliminated = false;
            for (uint256 j = 0; j < round.eliminatedNumbers.length; j++) {
                if (round.eliminatedNumbers[j] == i) {
                    isEliminated = true;
                    break;
                }
            }
            if (!isEliminated) {
                available[index] = i;
                index++;
            }
        }
        
        // Resize array to actual length
        uint256[] memory result = new uint256[](index);
        for (uint256 i = 0; i < index; i++) {
            result[i] = available[i];
        }
        
        return result;
    }

    function getEliminatedNumbers(uint256 roundId) external view override validRound(roundId) returns (uint256[] memory) {
        return rounds[roundId].eliminatedNumbers;
    }

    function getUserWinnings(address user) external view override returns (uint256) {
        return userWinnings[user];
    }

    function getTimeToNextElimination(uint256 roundId) external view override validRound(roundId) returns (uint256) {
        Round memory round = rounds[roundId];
        if (round.status != RoundStatus.Active) return 0;
        if (block.timestamp >= round.nextEliminationTime) return 0;
        return round.nextEliminationTime - block.timestamp;
    }

    function isNumberAvailable(uint256 roundId, uint256 number) external view override validRound(roundId) validNumber(number) returns (bool) {
        Round memory round = rounds[roundId];
        for (uint256 i = 0; i < round.eliminatedNumbers.length; i++) {
            if (round.eliminatedNumbers[i] == number) {
                return false;
            }
        }
        return true;
    }

    function getBetsByRound(uint256 roundId) external view override validRound(roundId) returns (Bet[] memory) {
        return roundBets[roundId];
    }

    function getTotalNumbers() external pure override returns (uint256) {
        return TOTAL_NUMBERS;
    }

    function getMinBetAmount() external view override returns (uint256) {
        return minBetAmount;
    }

    function getMaxBetAmount() external view override returns (uint256) {
        return maxBetAmount;
    }

    function getPlatformFeePercent() external view override returns (uint256) {
        return platformFeePercent;
    }

    // Main Game Functions
    function placeBet(uint256 number, uint256 amount) external override nonReentrant whenNotPaused validNumber(number) {
        require(amount >= minBetAmount && amount <= maxBetAmount, "Invalid bet amount");
        
        Round storage round = rounds[currentRoundId];
        require(round.status == RoundStatus.Active, "Round not active");
        require(!numberTaken[currentRoundId][number], "Number already taken");
        require(block.timestamp < round.nextEliminationTime, "Betting period ended");
        
        // Check if number is not eliminated
        for (uint256 i = 0; i < round.eliminatedNumbers.length; i++) {
            require(round.eliminatedNumbers[i] != number, "Number already eliminated");
        }

        // Transfer USDC from user
        usdcToken.safeTransferFrom(msg.sender, address(this), amount);

        // Create bet
        totalBetId++;
        Bet memory newBet = Bet({
            betId: totalBetId,
            roundId: currentRoundId,
            user: msg.sender,
            number: number,
            amount: amount,
            timestamp: block.timestamp,
            status: BetStatus.Active
        });

        roundBets[currentRoundId].push(newBet);
        userBetIds[currentRoundId][msg.sender].push(roundBets[currentRoundId].length - 1);
        numberTaken[currentRoundId][number] = true;
        
        // Update round pool
        round.totalPool += amount;

        emit BetPlaced(totalBetId, currentRoundId, msg.sender, number, amount, block.timestamp);
    }

    function eliminateNumber() external override nonReentrant whenNotPaused {
        Round storage round = rounds[currentRoundId];
        require(round.status == RoundStatus.Active, "Round not active");
        require(block.timestamp >= round.nextEliminationTime, "Elimination time not reached");
        require(round.vrfRequestId == bytes32(0), "VRF request already pending");

        // Request random number from Chainlink VRF
        bytes32 requestId = vrfCoordinator.requestRandomWords(
            keyHash,
            subscriptionId,
            REQUEST_CONFIRMATIONS,
            CALLBACK_GAS_LIMIT,
            NUM_WORDS
        );

        round.vrfRequestId = requestId;
        vrfRequestToRound[requestId] = currentRoundId;
    }

    function fulfillRandomWords(uint256 requestId, uint256[] memory randomWords) internal override {
        bytes32 reqId = bytes32(requestId);
        uint256 roundId = vrfRequestToRound[reqId];
        require(roundId != 0, "Invalid VRF request");

        Round storage round = rounds[roundId];
        require(round.status == RoundStatus.Active, "Round not active");

        // Get available numbers for elimination
        uint256[] memory availableNumbers = new uint256[](TOTAL_NUMBERS);
        uint256 availableCount = 0;

        for (uint256 i = 1; i <= TOTAL_NUMBERS; i++) {
            bool isEliminated = false;
            for (uint256 j = 0; j < round.eliminatedNumbers.length; j++) {
                if (round.eliminatedNumbers[j] == i) {
                    isEliminated = true;
                    break;
                }
            }
            if (!isEliminated) {
                availableNumbers[availableCount] = i;
                availableCount++;
            }
        }

        require(availableCount > 1, "Cannot eliminate last number");

        // Select random number to eliminate
        uint256 randomIndex = randomWords[0] % availableCount;
        uint256 eliminatedNumber = availableNumbers[randomIndex];

        // Add to eliminated numbers
        round.eliminatedNumbers.push(eliminatedNumber);

        // Update bets status for eliminated number
        _updateBetsForElimination(roundId, eliminatedNumber);

        // Check if round is complete (only one number left)
        if (availableCount == 2) { // After elimination, only 1 left
            _completeRound(roundId);
        } else {
            // Set next elimination time
            round.nextEliminationTime = block.timestamp + eliminationInterval;
            round.vrfRequestId = bytes32(0); // Reset VRF request
        }

        emit NumberEliminated(roundId, eliminatedNumber, round.nextEliminationTime, reqId);
    }

    function withdrawWinnings() external override nonReentrant {
        uint256 amount = userWinnings[msg.sender];
        require(amount > 0, "No winnings to withdraw");

        userWinnings[msg.sender] = 0;
        usdcToken.safeTransfer(msg.sender, amount);

        emit WinningsWithdrawn(msg.sender, amount, 0);
    }

    function emergencyWithdraw(uint256 roundId) external override nonReentrant validRound(roundId) {
        Round memory round = rounds[roundId];
        require(round.status == RoundStatus.Cancelled, "Round not cancelled");

        uint256[] memory betIds = userBetIds[roundId][msg.sender];
        uint256 totalRefund = 0;

        for (uint256 i = 0; i < betIds.length; i++) {
            Bet storage bet = roundBets[roundId][betIds[i]];
            if (bet.status != BetStatus.Cancelled) {
                totalRefund += bet.amount;
                bet.status = BetStatus.Cancelled;
            }
        }

        require(totalRefund > 0, "No refund available");
        usdcToken.safeTransfer(msg.sender, totalRefund);

        emit EmergencyWithdrawal(msg.sender, totalRefund, roundId);
    }

    function startNewRound() external override onlyOwner {
        _startNewRound();
    }

    // Internal Functions
    function _startNewRound() internal {
        currentRoundId++;
        
        rounds[currentRoundId] = Round({
            roundId: currentRoundId,
            startTime: block.timestamp,
            endTime: 0, // Will be set when round completes
            totalPool: 0,
            platformFee: 0,
            eliminatedNumbers: new uint256[](0),
            winningNumber: 0,
            winner: address(0),
            status: RoundStatus.Active,
            nextEliminationTime: block.timestamp + eliminationInterval,
            vrfRequestId: bytes32(0)
        });

        emit RoundStarted(
            currentRoundId,
            block.timestamp,
            0,
            block.timestamp + eliminationInterval
        );
    }

    function _updateBetsForElimination(uint256 roundId, uint256 eliminatedNumber) internal {
        Bet[] storage bets = roundBets[roundId];
        for (uint256 i = 0; i < bets.length; i++) {
            if (bets[i].number == eliminatedNumber && bets[i].status == BetStatus.Active) {
                bets[i].status = BetStatus.Eliminated;
            }
        }
    }

    function _completeRound(uint256 roundId) internal {
        Round storage round = rounds[roundId];
        
        // Find the winning number (the only one not eliminated)
        uint256 winningNumber = 0;
        for (uint256 i = 1; i <= TOTAL_NUMBERS; i++) {
            bool isEliminated = false;
            for (uint256 j = 0; j < round.eliminatedNumbers.length; j++) {
                if (round.eliminatedNumbers[j] == i) {
                    isEliminated = true;
                    break;
                }
            }
            if (!isEliminated) {
                winningNumber = i;
                break;
            }
        }

        require(winningNumber != 0, "No winning number found");

        // Find the winner
        address winner = address(0);
        Bet[] storage bets = roundBets[roundId];
        for (uint256 i = 0; i < bets.length; i++) {
            if (bets[i].number == winningNumber && bets[i].status == BetStatus.Active) {
                winner = bets[i].user;
                bets[i].status = BetStatus.Won;
                break;
            }
        }

        // Calculate payouts
        uint256 platformFee = (round.totalPool * platformFeePercent) / 10000;
        uint256 winnerPayout = round.totalPool - platformFee;

        // Update round
        round.status = RoundStatus.Completed;
        round.endTime = block.timestamp;
        round.winningNumber = winningNumber;
        round.winner = winner;
        round.platformFee = platformFee;
        round.vrfRequestId = bytes32(0);

        // Add winnings to user account
        if (winner != address(0)) {
            userWinnings[winner] += winnerPayout;
        }

        // Accumulate platform fees
        accumulatedPlatformFees += platformFee;

        emit RoundCompleted(roundId, winningNumber, winner, winnerPayout, platformFee);

        // Start new round automatically
        _startNewRound();
    }

    // Admin Functions
    function pauseContract() external override onlyOwner {
        _pause();
    }

    function unpauseContract() external override onlyOwner {
        _unpause();
    }

    function updateMinBetAmount(uint256 newAmount) external override onlyOwner {
        require(newAmount > 0, "Invalid amount");
        minBetAmount = newAmount;
    }

    function updateMaxBetAmount(uint256 newAmount) external override onlyOwner {
        require(newAmount > minBetAmount, "Max must be greater than min");
        maxBetAmount = newAmount;
    }

    function updatePlatformFeePercent(uint256 newPercent) external override onlyOwner {
        require(newPercent <= MAX_FEE_PERCENT, "Fee too high");
        platformFeePercent = newPercent;
    }

    function updateEliminationInterval(uint256 newInterval) external override onlyOwner {
        require(newInterval >= 10 minutes, "Interval too short");
        eliminationInterval = newInterval;
    }

    function withdrawPlatformFees() external override onlyOwner {
        uint256 amount = accumulatedPlatformFees;
        require(amount > 0, "No fees to withdraw");
        
        accumulatedPlatformFees = 0;
        usdcToken.safeTransfer(owner(), amount);
    }

    // Emergency functions
    function cancelCurrentRound(string memory reason) external onlyOwner {
        Round storage round = rounds[currentRoundId];
        require(round.status == RoundStatus.Active, "Round not active");
        
        round.status = RoundStatus.Cancelled;
        round.endTime = block.timestamp;
        
        emit RoundCancelled(currentRoundId, reason);
    }
}