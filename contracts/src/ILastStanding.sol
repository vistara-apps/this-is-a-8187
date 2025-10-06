// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title ILastStanding
 * @dev Interface for the Last Standing game contract
 */
interface ILastStanding {
    // Structs
    struct Round {
        uint256 roundId;
        uint256 startTime;
        uint256 endTime;
        uint256 totalPool;
        uint256 platformFee;
        uint256[] eliminatedNumbers;
        uint256 winningNumber;
        address winner;
        RoundStatus status;
        uint256 nextEliminationTime;
        bytes32 vrfRequestId;
    }

    struct Bet {
        uint256 betId;
        uint256 roundId;
        address user;
        uint256 number;
        uint256 amount;
        uint256 timestamp;
        BetStatus status;
    }

    enum RoundStatus {
        Preparing,
        Active,
        Completed,
        Cancelled
    }

    enum BetStatus {
        Active,
        Eliminated,
        Won,
        Cancelled
    }

    // Events
    event RoundStarted(
        uint256 indexed roundId,
        uint256 startTime,
        uint256 endTime,
        uint256 nextEliminationTime
    );

    event BetPlaced(
        uint256 indexed betId,
        uint256 indexed roundId,
        address indexed user,
        uint256 number,
        uint256 amount,
        uint256 timestamp
    );

    event NumberEliminated(
        uint256 indexed roundId,
        uint256 eliminatedNumber,
        uint256 nextEliminationTime,
        bytes32 vrfRequestId
    );

    event RoundCompleted(
        uint256 indexed roundId,
        uint256 winningNumber,
        address indexed winner,
        uint256 winnerPayout,
        uint256 platformFee
    );

    event RoundCancelled(
        uint256 indexed roundId,
        string reason
    );

    event WinningsWithdrawn(
        address indexed user,
        uint256 amount,
        uint256 roundId
    );

    event EmergencyWithdrawal(
        address indexed user,
        uint256 amount,
        uint256 roundId
    );

    // View Functions
    function getCurrentRound() external view returns (Round memory);
    function getRound(uint256 roundId) external view returns (Round memory);
    function getUserBets(address user, uint256 roundId) external view returns (Bet[] memory);
    function getAvailableNumbers(uint256 roundId) external view returns (uint256[] memory);
    function getEliminatedNumbers(uint256 roundId) external view returns (uint256[] memory);
    function getUserWinnings(address user) external view returns (uint256);
    function getTimeToNextElimination(uint256 roundId) external view returns (uint256);
    function isNumberAvailable(uint256 roundId, uint256 number) external view returns (bool);
    function getBetsByRound(uint256 roundId) external view returns (Bet[] memory);
    function getTotalNumbers() external view returns (uint256);
    function getMinBetAmount() external view returns (uint256);
    function getMaxBetAmount() external view returns (uint256);
    function getPlatformFeePercent() external view returns (uint256);

    // State Changing Functions
    function placeBet(uint256 number, uint256 amount) external;
    function startNewRound() external;
    function eliminateNumber() external;
    function withdrawWinnings() external;
    function emergencyWithdraw(uint256 roundId) external;

    // Admin Functions
    function pauseContract() external;
    function unpauseContract() external;
    function updateMinBetAmount(uint256 newAmount) external;
    function updateMaxBetAmount(uint256 newAmount) external;
    function updatePlatformFeePercent(uint256 newPercent) external;
    function updateEliminationInterval(uint256 newInterval) external;
    function withdrawPlatformFees() external;
}