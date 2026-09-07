// backend/contracts/supplierRegistryConfig.js
//
// Server-side copy of the SupplierRegistry contract address + ABI.
// The address is read from an environment variable rather than
// hardcoded, so it can be changed per environment (dev/staging/prod)
// without touching code. Keep this ABI in sync with
// frontend/src/supplierRegistry.js — same contract, used from two
// places (browser + server).

const supplierRegistryAddress = process.env.SUPPLIER_REGISTRY_ADDRESS;

if (!supplierRegistryAddress) {
  throw new Error(
    "SUPPLIER_REGISTRY_ADDRESS is not set in backend/.env — see .env.example"
  );
}

const supplierRegistryABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "wallet", "type": "address" }
    ],
    "name": "addAdmin",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "wallet", "type": "address" }
    ],
    "name": "removeAdmin",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "supplier", "type": "address" }
    ],
    "name": "verifySupplier",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "supplier", "type": "address" }
    ],
    "name": "isVerifiedSupplier",
    "outputs": [
      { "internalType": "bool", "name": "", "type": "bool" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [
      { "internalType": "address", "name": "", "type": "address" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "", "type": "address" }
    ],
    "name": "isAdmin",
    "outputs": [
      { "internalType": "bool", "name": "", "type": "bool" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "", "type": "address" }
    ],
    "name": "verifiedSuppliers",
    "outputs": [
      { "internalType": "bool", "name": "", "type": "bool" }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

module.exports = { supplierRegistryAddress, supplierRegistryABI };