// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./LaunchpadToken.sol";

contract TokenFactory {
    struct TokenInfo {
        address tokenAddress;
        string name;
        string symbol;
        uint256 totalSupply;
        uint8 decimals;
        string logoUrl;
        string website;
        string description;
        address creator;
        uint256 createdAt;
    }

    TokenInfo[] public allTokens;
    mapping(address => address[]) public creatorTokens;
    mapping(address => TokenInfo) public tokenDetails;

    uint256 public creationFee = 0.01 ether;
    address public owner;

    event TokenCreated(
        address indexed tokenAddress,
        address indexed creator,
        string name,
        string symbol,
        uint256 totalSupply,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function createToken(
        string memory name,
        string memory symbol,
        uint256 totalSupply,
        uint8 decimals,
        string memory logoUrl,
        string memory website,
        string memory description
    ) external payable returns (address) {
        require(msg.value >= creationFee, "Insufficient creation fee");
        require(bytes(name).length > 0, "Name required");
        require(bytes(symbol).length > 0, "Symbol required");
        require(totalSupply > 0, "Supply must be > 0");
        require(decimals <= 18, "Max 18 decimals");

        LaunchpadToken token = new LaunchpadToken(
            name,
            symbol,
            totalSupply,
            decimals,
            logoUrl,
            website,
            description,
            msg.sender
        );

        address tokenAddr = address(token);

        TokenInfo memory info = TokenInfo({
            tokenAddress: tokenAddr,
            name: name,
            symbol: symbol,
            totalSupply: totalSupply,
            decimals: decimals,
            logoUrl: logoUrl,
            website: website,
            description: description,
            creator: msg.sender,
            createdAt: block.timestamp
        });

        allTokens.push(info);
        creatorTokens[msg.sender].push(tokenAddr);
        tokenDetails[tokenAddr] = info;

        emit TokenCreated(tokenAddr, msg.sender, name, symbol, totalSupply, block.timestamp);

        return tokenAddr;
    }

    function getAllTokens() external view returns (TokenInfo[] memory) {
        return allTokens;
    }

    function getCreatorTokens(address creator) external view returns (address[] memory) {
        return creatorTokens[creator];
    }

    function getTotalTokensCreated() external view returns (uint256) {
        return allTokens.length;
    }

    function setCreationFee(uint256 newFee) external onlyOwner {
        creationFee = newFee;
    }

    function withdraw() external onlyOwner {
        payable(owner).transfer(address(this).balance);
    }
}
