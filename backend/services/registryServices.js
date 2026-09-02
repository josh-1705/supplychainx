// backend/services/registryService.js
//
// Server-side helper for automatically granting on-chain "admin" status
// to newly registered Admin users. This is what makes verification work
// for ANY admin, on ANY machine, with zero manual setup — the backend
// does the one-time addAdmin() call using its own funded relayer wallet,
// right when someone registers.

const { ethers } = require("ethers");

const {
  supplierRegistryAddress,
  supplierRegistryABI,
} = require("../contracts/supplierRegistryConfig");

let cachedContract = null;

function getRegistryContract() {
  if (cachedContract) return cachedContract;

  const { SEPOLIA_RPC_URL, SERVER_WALLET_PRIVATE_KEY } = process.env;

  if (!SEPOLIA_RPC_URL || !SERVER_WALLET_PRIVATE_KEY) {
    throw new Error(
      "SEPOLIA_RPC_URL and SERVER_WALLET_PRIVATE_KEY must be set in backend/.env"
    );
  }

  const provider = new ethers.JsonRpcProvider(SEPOLIA_RPC_URL);
  const relayerWallet = new ethers.Wallet(SERVER_WALLET_PRIVATE_KEY, provider);

  cachedContract = new ethers.Contract(
    supplierRegistryAddress,
    supplierRegistryABI,
    relayerWallet
  );

  return cachedContract;
}

/**
 * Grants on-chain admin status to a wallet address. Safe to call multiple
 * times for the same wallet (the contract's addAdmin is idempotent).
 * Never throws — logs and returns a result object instead, so a
 * blockchain hiccup never blocks user registration.
 */
async function grantOnChainAdmin(walletAddress) {
  if (!walletAddress || !ethers.isAddress(walletAddress)) {
    console.warn(
      `[registryService] Skipped addAdmin — invalid/missing wallet address: ${walletAddress}`
    );
    return { success: false, reason: "invalid_address" };
  }

  try {
    const registry = getRegistryContract();

    const alreadyAdmin = await registry.isAdmin(walletAddress);
    if (alreadyAdmin) {
      return { success: true, alreadyAdmin: true };
    }

    const tx = await registry.addAdmin(walletAddress);
    await tx.wait();

    console.log(
      `[registryService] Granted on-chain admin to ${walletAddress} (tx: ${tx.hash})`
    );

    return { success: true, txHash: tx.hash };
  } catch (error) {
    // Deliberately swallow the error here — registration should still
    // succeed even if the relayer wallet is temporarily out of gas or
    // the RPC endpoint is down. onChainAdminSynced=false on the User
    // record lets you spot and retry these later.
    console.error(
      `[registryService] Failed to grant on-chain admin to ${walletAddress}:`,
      error.message
    );
    return { success: false, reason: "tx_failed", error: error.message };
  }
}

module.exports = { grantOnChainAdmin, getRegistryContract };