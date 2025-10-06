// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@chainlink/contracts/src/v0.8/interfaces/VRFCoordinatorV2Interface.sol";
import "@chainlink/contracts/src/v0.8/VRFConsumerBaseV2.sol";
import "./interfaces/ILastStanding.sol";

/**
 * @title LastStanding
 * @dev A decentralized elimination game where players bet on numbers and the last standing number wins
 * @notice Uses Chainlink VRF for provably fair number elimination
 */
contract LastStanding is ILastStanding, Ownable, Pausable, ReentrancyGuard, VRFConsumerBaseV2 {
    using SafeERC20 for IERC20;

    // Constants
    uint256 public constant TOTAL_NUMBERS = 24;
    uint256 public constant BASIS_POINTS = 10000;
    uint256 public constant DEFAULT_ELIMINATION_INTERVAL = 1 hours;

    // State variables
    IERC20 public usdcToken;
    uint256 public currentRoundId;
    uint256 public nextBetId;
    uint256 public minBetAmount;
    uint256 public maxBetAmount;
    uint256 public platformFeeRate; // in basis points (e.g., 200 = 2%)
    uint256 public platformFeesBalance;

    // Chainlink VRF
    VRFCoordinatorV2Interface private immutable vrfCoordinator;
    uint64 private immutable subscriptionId;
    bytes32 private immutable keyHash;
    uint32 private constant CALLBACK_GAS_LIMIT = 100000;
    uint16 private constant REQUEST_CONFIRMATIONS = 3;
    uint32 private constant NUM_WORDS = 1;

    // Mappings
    mapping(uint256 => Round) public rounds;
    mapping(uint256 => Bet) public bets;
    mapping(uint256 => uint256[]) public roundBets; // roundId => betIds[]
    mapping(address => uint256[]) public userBets; // user => betIds[]
    mapping(uint256 => uint256) public vrfRequestToRound; // VRF requestId => roundId
    mapping(uint256 => mapping(uint256 => bool)) public roundNumberExists; // roundId => number => exists
    mapping(uint256 => mapping(address => uint256[])) public userRoundBets; // roundId => user => betIds[]

    // Modifiers
    modifier validRound(uint256 _roundId) {
        require(_roundId > 0 && _roundId <= currentRoundId, "Invalid round ID");
        _;
    }

    modifier validNumber(uint256 _number) {
        require(_number >= 1 && _number <= TOTAL_NUMBERS, "Invalid number");
        _;
    }

    modifier roundActive(uint256 _roundId) {
        require(rounds[_roundId].status == RoundStatus.Active, "Round not active");
        _;
    }

    modifier roundCompleted(uint256 _roundId) {
        require(rounds[_roundId].status == RoundStatus.Completed, "Round not completed");
        _;
    }

    constructor(
        address _usdcToken,
        address _vrfCoordinator,
        uint64 _subscriptionId,
        bytes32 _keyHash,
        uint256 _minBetAmount,
        uint256 _maxBetAmount,
        uint256 _platformFeeRate
    ) VRFConsumerBaseV2(_vrfCoordinator) {
        require(_usdcToken != address(0), "Invalid USDC token address");
        require(_vrfCoordinator != address(0), "Invalid VRF coordinator address");
        require(_minBetAmount > 0, "Min bet amount must be greater than 0");
        require(_maxBetAmount >= _minBetAmount, "Max bet amount must be >= min bet amount");
        require(_platformFeeRate <= 1000, "Platform fee rate too high"); // Max 10%

        usdcToken = IERC20(_usdcToken);
        vrfCoordinator = VRFCoordinatorV2Interface(_vrfCoordinator);
        subscriptionId = _subscriptionId;
        keyHash = _keyHash;
        minBetAmount = _minBetAmount;
        maxBetAmount = _maxBetAmount;
        platformFeeRate = _platformFeeRate;
        nextBetId = 1;
    }

    /**
     * @dev Creates a new round
     * @param _eliminationInterval Time between eliminations in seconds
     * @return roundId The ID of the created round
     */
    function createRound(uint256 _eliminationInterval) external override onlyOwner returns (uint256 roundId) {
        require(_eliminationInterval >= 1 minutes, "Elimination interval too short");
        
        // Complete previous round if it exists and is active
        if (currentRoundId > 0 && rounds[currentRoundId].status == RoundStatus.Active) {
            _forceCompleteRound(currentRoundId);
        }

        roundId = ++currentRoundId;
        
        rounds[roundId] = Round({
            roundId: roundId,
            startTime: block.timestamp,
            endTime: 0, // Will be set when round completes
            totalPool: 0,
            platformFee: 0,
            eliminatedNumbers: new uint256[](0),
            winningNumber: 0,
            winner: address(0),
            status: RoundStatus.Active,
            lastEliminationTime: block.timestamp,
            eliminationInterval: _eliminationInterval
        });

        emit RoundCreated(roundId, block.timestamp, 0);
    }

    /**
     * @dev Places a bet on a number for the current round
     * @param _roundId The round ID to bet on
     * @param _number The number to bet on (1-24)
     * @param _amount The amount to bet in USDC
     */
    function placeBet(uint256 _roundId, uint256 _number, uint256 _amount) 
        external 
        override 
        validRound(_roundId) 
        validNumber(_number) 
        roundActive(_roundId) 
        whenNotPaused 
        nonReentrant 
    {
        require(_amount >= minBetAmount && _amount <= maxBetAmount, "Invalid bet amount");
        require(isNumberAvailable(_roundId, _number), "Number not available");
        require(!roundNumberExists[_roundId][_number] || 
                getUserBets(msg.sender, _roundId).length == 0, "User already has a bet in this round");

        // Transfer USDC from user
        usdcToken.safeTransferFrom(msg.sender, address(this), _amount);

        // Calculate platform fee
        uint256 fee = (_amount * platformFeeRate) / BASIS_POINTS;
        uint256 poolAmount = _amount - fee;

        // Create bet
        uint256 betId = nextBetId++;
        bets[betId] = Bet({
            betId: betId,
            roundId: _roundId,
            user: msg.sender,
            number: _number,
            amount: _amount,
            timestamp: block.timestamp,
            isWinner: false,
            status: BetStatus.Active
        });

        // Update mappings
        roundBets[_roundId].push(betId);
        userBets[msg.sender].push(betId);
        userRoundBets[_roundId][msg.sender].push(betId);
        roundNumberExists[_roundId][_number] = true;

        // Update round state
        rounds[_roundId].totalPool += poolAmount;
        rounds[_roundId].platformFee += fee;
        platformFeesBalance += fee;

        emit BetPlaced(betId, _roundId, msg.sender, _number, _amount);
    }

    /**
     * @dev Eliminates a random number using Chainlink VRF
     * @param _roundId The round ID to eliminate a number from
     */
    function eliminateNumber(uint256 _roundId) 
        external 
        override 
        validRound(_roundId) 
        roundActive(_roundId) 
        whenNotPaused 
    {
        require(canEliminateNumber(_roundId), "Cannot eliminate number yet");
        
        uint256[] memory availableNumbers = getAvailableNumbers(_roundId);
        require(availableNumbers.length > 1, "Cannot eliminate last number");

        // Request random number from Chainlink VRF
        uint256 requestId = vrfCoordinator.requestRandomWords(
            keyHash,
            subscriptionId,
            REQUEST_CONFIRMATIONS,
            CALLBACK_GAS_LIMIT,
            NUM_WORDS
        );

        vrfRequestToRound[requestId] = _roundId;
    }

    /**
     * @dev Callback function used by VRF Coordinator
     */
    function fulfillRandomWords(uint256 requestId, uint256[] memory randomWords) internal override {
        uint256 roundId = vrfRequestToRound[requestId];
        require(roundId > 0, "Invalid VRF request");

        Round storage round = rounds[roundId];
        require(round.status == RoundStatus.Active, "Round not active");

        uint256[] memory availableNumbers = getAvailableNumbers(roundId);
        require(availableNumbers.length > 0, "No available numbers");

        // Select random number to eliminate
        uint256 randomIndex = randomWords[0] % availableNumbers.length;
        uint256 eliminatedNumber = availableNumbers[randomIndex];

        // Add to eliminated numbers
        round.eliminatedNumbers.push(eliminatedNumber);
        round.lastEliminationTime = block.timestamp;

        // Update eliminated bets
        uint256[] memory roundBetIds = roundBets[roundId];
        for (uint256 i = 0; i < roundBetIds.length; i++) {
            Bet storage bet = bets[roundBetIds[i]];
            if (bet.number == eliminatedNumber && bet.status == BetStatus.Active) {
                bet.status = BetStatus.Eliminated;
            }
        }

        emit NumberEliminated(roundId, eliminatedNumber, block.timestamp);

        // Check if round should complete
        if (availableNumbers.length == 1) {
            _completeRound(roundId);
        }
    }

    /**
     * @dev Completes a round and determines the winner
     * @param _roundId The round ID to complete
     */
    function completeRound(uint256 _roundId) external override validRound(_roundId) roundActive(_roundId) {
        uint256[] memory availableNumbers = getAvailableNumbers(_roundId);
        require(availableNumbers.length <= 1, "Round cannot be completed yet");
        
        _completeRound(_roundId);
    }

    /**
     * @dev Internal function to complete a round
     */
    function _completeRound(uint256 _roundId) internal {
        Round storage round = rounds[_roundId];
        round.status = RoundStatus.Completed;
        round.endTime = block.timestamp;

        uint256[] memory availableNumbers = getAvailableNumbers(_roundId);
        
        if (availableNumbers.length == 1) {
            // Normal completion - one winner
            uint256 winningNumber = availableNumbers[0];
            round.winningNumber = winningNumber;

            // Find winner
            uint256[] memory roundBetIds = roundBets[_roundId];
            for (uint256 i = 0; i < roundBetIds.length; i++) {
                Bet storage bet = bets[roundBetIds[i]];
                if (bet.number == winningNumber && bet.status == BetStatus.Active) {
                    bet.status = BetStatus.Won;
                    bet.isWinner = true;
                    round.winner = bet.user;
                    break;
                }
            }

            emit RoundCompleted(_roundId, winningNumber, round.winner, round.totalPool);
        } else {
            // Force completion - no winner, refund all active bets
            round.winningNumber = 0;
            round.winner = address(0);
            
            uint256[] memory roundBetIds = roundBets[_roundId];
            for (uint256 i = 0; i < roundBetIds.length; i++) {
                Bet storage bet = bets[roundBetIds[i]];
                if (bet.status == BetStatus.Active) {
                    bet.status = BetStatus.Cancelled;
                }
            }

            emit RoundCompleted(_roundId, 0, address(0), 0);
        }
    }

    /**
     * @dev Force completes a round (admin function)
     */
    function _forceCompleteRound(uint256 _roundId) internal {
        Round storage round = rounds[_roundId];
        if (round.status == RoundStatus.Active) {
            _completeRound(_roundId);
        }
    }

    /**
     * @dev Allows winner to withdraw their prize
     * @param _roundId The round ID to withdraw from
     */
    function withdrawPrize(uint256 _roundId) 
        external 
        override 
        validRound(_roundId) 
        roundCompleted(_roundId) 
        nonReentrant 
    {
        Round storage round = rounds[_roundId];
        require(round.winner == msg.sender, "Not the winner");
        require(round.totalPool > 0, "No prize to withdraw");

        uint256 prize = round.totalPool;
        round.totalPool = 0;

        usdcToken.safeTransfer(msg.sender, prize);

        emit PrizeWithdrawn(_roundId, msg.sender, prize);
    }

    /**
     * @dev Allows users to withdraw refunds for cancelled bets
     * @param _roundId The round ID to withdraw from
     */
    function emergencyWithdraw(uint256 _roundId) 
        external 
        override 
        validRound(_roundId) 
        nonReentrant 
    {
        uint256[] memory userBetIds = userRoundBets[_roundId][msg.sender];
        require(userBetIds.length > 0, "No bets found");

        uint256 totalRefund = 0;
        
        for (uint256 i = 0; i < userBetIds.length; i++) {
            Bet storage bet = bets[userBetIds[i]];
            if (bet.status == BetStatus.Cancelled) {
                totalRefund += bet.amount;
                bet.status = BetStatus.Eliminated; // Mark as processed
            }
        }

        require(totalRefund > 0, "No refund available");

        usdcToken.safeTransfer(msg.sender, totalRefund);

        emit EmergencyWithdraw(_roundId, msg.sender, totalRefund);
    }

    /**
     * @dev Allows owner to withdraw platform fees
     */
    function withdrawPlatformFees() external override onlyOwner nonReentrant {
        require(platformFeesBalance > 0, "No fees to withdraw");

        uint256 amount = platformFeesBalance;
        platformFeesBalance = 0;

        usdcToken.safeTransfer(owner(), amount);

        emit PlatformFeeWithdrawn(owner(), amount);
    }

    // View Functions

    function getCurrentRound() external view override returns (Round memory) {
        return rounds[currentRoundId];
    }

    function getRound(uint256 _roundId) external view override returns (Round memory) {
        return rounds[_roundId];
    }

    function getBet(uint256 _betId) external view override returns (Bet memory) {
        return bets[_betId];
    }

    function getUserBets(address _user, uint256 _roundId) public view override returns (Bet[] memory) {
        uint256[] memory betIds = userRoundBets[_roundId][_user];
        Bet[] memory userBetsArray = new Bet[](betIds.length);
        
        for (uint256 i = 0; i < betIds.length; i++) {
            userBetsArray[i] = bets[betIds[i]];
        }
        
        return userBetsArray;
    }

    function getAvailableNumbers(uint256 _roundId) public view override returns (uint256[] memory) {
        uint256[] memory eliminated = rounds[_roundId].eliminatedNumbers;
        uint256[] memory available = new uint256[](TOTAL_NUMBERS - eliminated.length);
        uint256 availableIndex = 0;

        for (uint256 i = 1; i <= TOTAL_NUMBERS; i++) {
            bool isEliminated = false;
            for (uint256 j = 0; j < eliminated.length; j++) {
                if (eliminated[j] == i) {
                    isEliminated = true;
                    break;
                }
            }
            if (!isEliminated) {
                available[availableIndex] = i;
                availableIndex++;
            }
        }

        return available;
    }

    function getEliminatedNumbers(uint256 _roundId) external view override returns (uint256[] memory) {
        return rounds[_roundId].eliminatedNumbers;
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

    function getPlatformFeeRate() external view override returns (uint256) {
        return platformFeeRate;
    }

    function canEliminateNumber(uint256 _roundId) public view override returns (bool) {
        Round memory round = rounds[_roundId];
        return round.status == RoundStatus.Active && 
               block.timestamp >= round.lastEliminationTime + round.eliminationInterval;
    }

    function isNumberAvailable(uint256 _roundId, uint256 _number) public view override returns (bool) {
        uint256[] memory eliminated = rounds[_roundId].eliminatedNumbers;
        for (uint256 i = 0; i < eliminated.length; i++) {
            if (eliminated[i] == _number) {
                return false;
            }
        }
        return true;
    }

    function getRoundPrize(uint256 _roundId) external view override returns (uint256) {
        return rounds[_roundId].totalPool;
    }

    function getPlatformFeesBalance() external view override returns (uint256) {
        return platformFeesBalance;
    }

    // Admin Functions

    function setMinBetAmount(uint256 _minBetAmount) external override onlyOwner {
        require(_minBetAmount > 0, "Min bet amount must be greater than 0");
        require(_minBetAmount <= maxBetAmount, "Min bet amount must be <= max bet amount");
        minBetAmount = _minBetAmount;
    }

    function setMaxBetAmount(uint256 _maxBetAmount) external override onlyOwner {
        require(_maxBetAmount >= minBetAmount, "Max bet amount must be >= min bet amount");
        maxBetAmount = _maxBetAmount;
    }

    function setPlatformFeeRate(uint256 _feeRate) external override onlyOwner {
        require(_feeRate <= 1000, "Platform fee rate too high"); // Max 10%
        platformFeeRate = _feeRate;
    }

    function setUSDCToken(address _usdcToken) external override onlyOwner {
        require(_usdcToken != address(0), "Invalid USDC token address");
        usdcToken = IERC20(_usdcToken);
    }

    function pause() external override onlyOwner {
        _pause();
    }

    function unpause() external override onlyOwner {
        _unpause();
    }
}