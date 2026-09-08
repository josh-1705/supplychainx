// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title SupplierRegistry
/// @notice Tracks which supplier wallet addresses have been verified.
/// @dev Deploy your own copy of this contract to run SupplyChainX fully
/// independently. The wallet that deploys it becomes the owner and
/// first admin automatically. See README / setup guide for the full
/// deployment walkthrough (Remix + MetaMask, no coding required).
contract SupplierRegistry {
    address public owner;
    mapping(address => bool) public isAdmin;
    mapping(address => bool) public verifiedSuppliers;

    event AdminAdded(address indexed admin);
    event AdminRemoved(address indexed admin);
    event SupplierVerified(address indexed supplier, address indexed verifiedBy);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only the contract owner can do this");
        _;
    }

    modifier onlyAdmin() {
        require(isAdmin[msg.sender], "Not an authorized admin wallet");
        _;
    }

    constructor() {
        owner = msg.sender;
        isAdmin[msg.sender] = true;
    }

    function addAdmin(address wallet) external onlyOwner {
        isAdmin[wallet] = true;
        emit AdminAdded(wallet);
    }

    function removeAdmin(address wallet) external onlyOwner {
        isAdmin[wallet] = false;
        emit AdminRemoved(wallet);
    }

    function verifySupplier(address supplier) external onlyAdmin {
        verifiedSuppliers[supplier] = true;
        emit SupplierVerified(supplier, msg.sender);
    }

    function isVerifiedSupplier(address supplier) external view returns (bool) {
        return verifiedSuppliers[supplier];
    }
}
