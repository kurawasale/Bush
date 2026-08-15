// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract PumpToken {
    string public name;
    string public symbol;
    uint8 public constant decimals = 18;
    uint256 public immutable maxSupply;
    uint256 public totalSupply;
    address public owner;
    address public market;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 amount);
    event Approval(address indexed owner, address indexed spender, uint256 amount);
    event MarketSet(address indexed market);
    event OwnershipTransferred(address indexed oldOwner, address indexed newOwner);

    modifier onlyOwner() {
        require(msg.sender == owner, "ONLY_OWNER");
        _;
    }

    modifier onlyMarket() {
        require(msg.sender == market, "ONLY_MARKET");
        _;
    }

    constructor(string memory tokenName, string memory tokenSymbol, uint256 tokenMaxSupply, address tokenOwner) {
        require(bytes(tokenName).length > 0, "NAME_REQUIRED");
        require(bytes(tokenSymbol).length > 0, "SYMBOL_REQUIRED");
        require(tokenMaxSupply > 0, "SUPPLY_REQUIRED");
        require(tokenOwner != address(0), "OWNER_REQUIRED");
        name = tokenName;
        symbol = tokenSymbol;
        maxSupply = tokenMaxSupply;
        owner = tokenOwner;
        emit OwnershipTransferred(address(0), tokenOwner);
    }

    function setMarket(address newMarket) external onlyOwner {
        require(market == address(0), "MARKET_ALREADY_SET");
        require(newMarket != address(0), "MARKET_REQUIRED");
        market = newMarket;
        emit MarketSet(newMarket);
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        _transfer(msg.sender, to, amount);
        return true;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        uint256 allowed = allowance[from][msg.sender];
        require(allowed >= amount, "ALLOWANCE");
        if (allowed != type(uint256).max) {
            allowance[from][msg.sender] = allowed - amount;
            emit Approval(from, msg.sender, allowance[from][msg.sender]);
        }
        _transfer(from, to, amount);
        return true;
    }

    function mintFromMarket(address to, uint256 amount) external onlyMarket {
        require(totalSupply + amount <= maxSupply, "MAX_SUPPLY");
        totalSupply += amount;
        balanceOf[to] += amount;
        emit Transfer(address(0), to, amount);
    }

    function burnFromMarket(address from, uint256 amount) external onlyMarket {
        require(balanceOf[from] >= amount, "BALANCE");
        balanceOf[from] -= amount;
        totalSupply -= amount;
        emit Transfer(from, address(0), amount);
    }

    function _transfer(address from, address to, uint256 amount) internal {
        require(to != address(0), "TO_REQUIRED");
        require(balanceOf[from] >= amount, "BALANCE");
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
    }
}
