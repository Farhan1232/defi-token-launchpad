// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract LaunchpadToken is ERC20, ERC20Burnable, Ownable {
    uint8 private _decimals;
    string public logoUrl;
    string public website;
    string public description;

    constructor(
        string memory name,
        string memory symbol,
        uint256 initialSupply,
        uint8 tokenDecimals,
        string memory _logoUrl,
        string memory _website,
        string memory _description,
        address creator
    ) ERC20(name, symbol) Ownable(creator) {
        _decimals = tokenDecimals;
        logoUrl = _logoUrl;
        website = _website;
        description = _description;
        _mint(creator, initialSupply * (10 ** tokenDecimals));
    }

    function decimals() public view override returns (uint8) {
        return _decimals;
    }

    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
}
