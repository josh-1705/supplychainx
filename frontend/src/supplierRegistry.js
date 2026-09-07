// frontend/src/supplierRegistry.js
//
// Address is read from an environment variable rather than hardcoded,
// so it's configurable per environment without touching code. Set
// REACT_APP_SUPPLIER_REGISTRY_ADDRESS in frontend/.env — see .env.example.
//
// Note: like everything under REACT_APP_*, this value is baked into the
// production build and visible in the browser. That's expected and fine
// here — a deployed contract's address isn't a secret, it's public
// information on-chain. Only private keys are secrets, and none live
// in the frontend.

export const supplierRegistryAddress =
  process.env.REACT_APP_SUPPLIER_REGISTRY_ADDRESS;

if (!supplierRegistryAddress) {
  // eslint-disable-next-line no-console
  console.error(
    "REACT_APP_SUPPLIER_REGISTRY_ADDRESS is not set in frontend/.env — see .env.example"
  );
}

export const supplierRegistryABI = [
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