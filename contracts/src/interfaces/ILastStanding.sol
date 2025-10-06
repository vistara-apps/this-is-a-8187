// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title ILastStanding
 * @dev Interface for the LastStanding game contract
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
        uint256 lastEliminationTime;
        uint256 eliminationInterval;
    }

    struct Bet {
        uint256 betId;
        uint256 roundId;
        address user;
        uint256 number;
        uint256 amount;
        uint256 timestamp;
        bool isWinner;
        BetStatus status;
    }

    // Enums
    enum RoundStatus {
        Pending,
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
    event RoundCreated(uint256 indexed roundId, uint256 startTime, uint256 endTime);
    event BetPlaced(
        uint256 indexed betId,
        uint256 indexed roundId,
        address indexed user,
        uint256 number,
        uint256 amount
    );
    event NumberEliminated(uint256 indexed roundId, uint256 number, uint256 timestamp);
    event RoundCompleted(uint256 indexed roundId, uint256 winningNumber, address winner, uint256 prize);
    event PrizeWithdrawn(uint256 indexed roundId, address indexed winner, uint256 amount);
    event PlatformFeeWithdrawn(address indexed owner, uint256 amount);
    event EmergencyWithdraw(uint256 indexed roundId, address indexed user, uint256 amount);

    // Core Functions
    function createRound(uint256 _eliminationInterval) external returns (uint256 roundId);
    function placeBet(uint256 _roundId, uint256 _number, uint256 _amount) external;
    function eliminateNumber(uint256 _roundId) external;
    function completeRound(uint256 _roundId) external;
    function withdrawPrize(uint256 _roundId) external;
    function withdrawPlatformFees() external;
    function emergencyWithdraw(uint256 _roundId) external;

    // View Functions
    function getCurrentRound() external view returns (Round memory);
    function getRound(uint256 _roundId) external view returns (Round memory);
    function getBet(uint256 _betId) external view returns (Bet memory);
    function getUserBets(address _user, uint256 _roundId) external view returns (Bet[] memory);
    function getAvailableNumbers(uint256 _roundId) external view returns (uint256[] memory);
    function getEliminatedNumbers(uint256 _roundId) external view returns (uint256[] memory);
    function getTotalNumbers() external view returns (uint256);
    function getMinBetAmount() external view returns (uint256);
    function getMaxBetAmount() external view returns (uint256);
    function getPlatformFeeRate() external view returns (uint256);
    function canEliminateNumber(uint256 _roundId) external view returns (bool);
    function isNumberAvailable(uint256 _roundId, uint256 _number) external view returns (bool);
    function getRoundPrize(uint256 _roundId) external view returns (uint256);
    function getPlatformFeesBalance() external view returns (uint256);

    // Admin Functions
    function setMinBetAmount(uint256 _minBetAmount) external;
    function setMaxBetAmount(uint256 _maxBetAmount) external;
    function setPlatformFeeRate(uint256 _feeRate) external;
    function setUSDCToken(address _usdcToken) external;
    function pause() external;
    function unpause() external;
}