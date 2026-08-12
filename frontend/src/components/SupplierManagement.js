import { useEffect, useState, useRef } from "react";
import { ethers } from "ethers";
import {
  FaUsers,
  FaPlus,
  FaTimes,
  FaCheckCircle,
  FaEllipsisV,
  FaExclamationTriangle
} from "react-icons/fa";
import API from "../services/api";
import {
  supplyContractABI,
  supplyContractBytecode
} from "../supplyContract";

import {
  supplierRegistryAddress,
  supplierRegistryABI
} from "../supplierRegistry";

// Minimum balance we recommend a wallet holds before it's used to deploy
// or interact with the supply contract, so gas doesn't run out mid-flow.
// This is advisory only — it warns the Admin but never blocks the form.
const MIN_WALLET_BALANCE_ETH = "0.01";
const MIN_WALLET_BALANCE_WEI = ethers.parseEther(MIN_WALLET_BALANCE_ETH);

function SupplierManagement() {

  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading]     = useState(true);

  // ── Edit modal state ──────────────────────────
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [editName, setEditName]               = useState("");
  const [editCompany, setEditCompany]         = useState("");
  const [saving, setSaving]                   = useState(false);

  // ── Add Supplier modal state ──────────────────
  const [showAddModal, setShowAddModal] = useState(false);
  const [adding, setAdding]             = useState(false);
  const [addForm, setAddForm] = useState({
    name:          "",
    email:         "",
    password:      "",
    companyName:   "",
    walletAddress: ""
  });

  // Holds the dynamically generated wallet so the Admin can copy
  // the private key before submitting. Cleared when modal closes.
  const [generatedWallet, setGeneratedWallet] = useState(null);

  // Balance check state (advisory only — never blocks submission).
  // balanceWarnings holds zero or more human-readable warning strings
  // shown in the Add Supplier modal.
  const [balanceWarnings, setBalanceWarnings] = useState([]);
  const [checkingBalances, setCheckingBalances] = useState(false);

  // ── Row action dropdown state ─────────────────
  const [openMenuId, setOpenMenuId] = useState(null);
  const [menuDirection, setMenuDirection] = useState("down");
  const menuRef = useRef(null);

  // Opens/closes the dropdown, and checks whether there's enough room
  // below the trigger button before deciding which way it should open —
  // otherwise rows near the bottom of the table render a menu that's
  // partly hidden and forces the whole page to scroll to see it.
  function handleToggleMenu(e, id) {
    if (openMenuId === id) {
      setOpenMenuId(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    setMenuDirection(spaceBelow < 220 ? "up" : "down");
    setOpenMenuId(id);
  }

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    }

    if (openMenuId) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openMenuId]);

  useEffect(() => {
    loadSuppliers();
  }, []);

  async function loadSuppliers() {
    try {
      const response = await API.get("/suppliers");
      setSuppliers(response.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  // ── Add Supplier: form field change ───────────
  function handleAddFormChange(e) {
    setAddForm({
      ...addForm,
      [e.target.name]: e.target.value
    });
  }

  function openAddModal() {
    setAddForm({
      name:          "",
      email:         "",
      password:      "",
      companyName:   "",
      walletAddress: ""
    });
    setBalanceWarnings([]);
    setShowAddModal(true);
    generateWallet(); // dynamically create the wallet as soon as the modal opens
  }

  function closeAddModal() {
    setGeneratedWallet(null);
    setBalanceWarnings([]);
    setShowAddModal(false);
  }

  // ── Check that both wallets hold enough ETH for gas ───
  // Checks (1) the Admin's connected MetaMask wallet — it pays gas to
  // deploy the supplier's contract — and (2) the supplier's own wallet,
  // which is freshly generated and always starts at 0 balance, so it
  // will need funding before the supplier can transact on their own.
  // This is advisory only: it never blocks Add Supplier, it just warns.
  async function checkWalletBalances(supplierWalletAddress) {
    if (!window.ethereum) {
      setBalanceWarnings([
        "MetaMask isn't detected, so wallet balances couldn't be checked."
      ]);
      return;
    }

    setCheckingBalances(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const warnings = [];

      // Admin's connected wallet (pays gas for deployment)
      const accounts = await window.ethereum.request({ method: "eth_accounts" });
      if (accounts && accounts.length > 0) {
        const adminBalance = await provider.getBalance(accounts[0]);
        if (adminBalance < MIN_WALLET_BALANCE_WEI) {
          warnings.push(
            `Your connected wallet has ${ethers.formatEther(adminBalance)} ETH, ` +
            `below the recommended ${MIN_WALLET_BALANCE_ETH} ETH needed to cover ` +
            `gas for deploying this supplier's contract.`
          );
        }
      } else {
        warnings.push("Connect MetaMask to check your wallet's balance before deploying.");
      }

      // Supplier's newly generated wallet
      if (supplierWalletAddress) {
        const supplierBalance = await provider.getBalance(supplierWalletAddress);
        if (supplierBalance < MIN_WALLET_BALANCE_WEI) {
          warnings.push(
            `The new supplier's wallet has ${ethers.formatEther(supplierBalance)} ETH. ` +
            `Fund it with at least ${MIN_WALLET_BALANCE_ETH} ETH so the supplier can pay ` +
            `gas for their own transactions later.`
          );
        }
      }

      setBalanceWarnings(warnings);
    } catch (error) {
      console.log(error);
    } finally {
      setCheckingBalances(false);
    }
  }

  // ── Generate a fresh Ethereum wallet for the supplier ──
  // Uses ethers.Wallet.createRandom() — no MetaMask needed, runs
  // entirely in-browser. The private key is shown ONCE to the Admin
  // so they can share it with the supplier (who imports it into their
  // own MetaMask). It is never sent to the backend or stored anywhere.
  function generateWallet() {
    const wallet = ethers.Wallet.createRandom();
    setGeneratedWallet({
      address:    wallet.address,
      privateKey: wallet.privateKey,
      mnemonic:   wallet.mnemonic?.phrase || ""
    });
    checkWalletBalances(wallet.address);
    setAddForm(prev => ({
      ...prev,
      walletAddress: wallet.address
    }));
  }

  // ── Switch MetaMask to Sepolia ────────────────
  // Uses the standard EIP-3326 request; falls back to EIP-3085
  // (wallet_addEthereumChain) if the user's MetaMask has never
  // had Sepolia added before, which throws error code 4902.
  async function switchToSepolia() {
    const SEPOLIA_CHAIN_ID_HEX = "0xaa36a7"; // 11155111

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
      });
      return true;
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [{
              chainId: SEPOLIA_CHAIN_ID_HEX,
              chainName: "Sepolia",
              nativeCurrency: { name: "Sepolia ETH", symbol: "ETH", decimals: 18 },
              rpcUrls: ["https://rpc.sepolia.org"],
              blockExplorerUrls: ["https://sepolia.etherscan.io"],
            }],
          });
          return true;
        } catch (addError) {
          console.log(addError);
          alert("Couldn't add Sepolia to MetaMask: " + addError.message);
          return false;
        }
      }

      // User rejected the switch prompt, or some other error
      console.log(switchError);
      if (switchError.code !== 4001) {
        alert("Couldn't switch network: " + switchError.message);
      }
      return false;
    }
  }

  // ── Deploy + verify a supplier's smart contract ──
  // Called immediately after a supplier is added, and also
  // available as a manual retry via the "Verify" button if the
  // MetaMask prompt was rejected or failed the first time.
  async function deployAndVerify(supplier) {
    try {
      if (!window.ethereum) {
        alert("Please install MetaMask");
        return;
      }

      // Validate the supplier's stored wallet address before we
      // even try to talk to MetaMask — a malformed address here
      // would otherwise surface as a confusing on-chain revert.
      if (!ethers.isAddress(supplier.walletAddress)) {
        alert(
          `Cannot deploy: "${supplier.walletAddress}" is not a valid ` +
          "wallet address. Edit the supplier and fix the address, then retry."
        );
        return;
      }

      let provider = new ethers.BrowserProvider(window.ethereum);

      // This app assumes Sepolia testnet (see TransactionHistory's
      // Etherscan links). Deploying while MetaMask is on the wrong
      // network is the #1 cause of an unexplained "missing revert
      // data" error during gas estimation — offer to switch
      // automatically instead of just telling the Admin to do it.
      let currentNetwork = await provider.getNetwork();
      const SEPOLIA_CHAIN_ID = 11155111n;

      if (currentNetwork.chainId !== SEPOLIA_CHAIN_ID) {
        const shouldSwitch = window.confirm(
          `MetaMask is on "${currentNetwork.name}" (chain ID ${currentNetwork.chainId}), ` +
          `but this app requires Sepolia testnet. Switch now?`
        );

        if (!shouldSwitch) return;

        const switched = await switchToSepolia();
        if (!switched) return;

        // Re-create the provider and re-check the network — MetaMask
        // doesn't always update the existing provider instance in place.
        provider = new ethers.BrowserProvider(window.ethereum);
        currentNetwork = await provider.getNetwork();

        if (currentNetwork.chainId !== SEPOLIA_CHAIN_ID) {
          alert("Still not on Sepolia after switching. Please check MetaMask and try again.");
          return;
        }
      }

      const signer = await provider.getSigner();

      // A zero balance on the connected account is the #2 cause of
      // this same vague error — the node can't simulate a deployment
      // the account couldn't actually pay gas for.
      const balance = await provider.getBalance(signer.address);
      if (balance === 0n) {
        alert(
          "The connected MetaMask account has no Sepolia test ETH, " +
          "so it can't pay gas to deploy this contract. Fund the " +
          "account from a Sepolia faucet and try again."
        );
        return;
      }

      // Step 1: Deploy a fresh SupplyContract for this supplier
      const factory = new ethers.ContractFactory(
        supplyContractABI,
        supplyContractBytecode,
        signer
      );

      // Skip automatic gas estimation (eth_estimateGas) and supply an
      // explicit limit instead. Public Sepolia RPC endpoints are known
      // to fail estimation with no error data for reasons unrelated to
      // the contract itself — this sends the transaction directly so
      // any genuine on-chain revert reason surfaces instead of a vague
      // "missing revert data" estimation failure.
      const deployedContract = await factory.deploy(
        supplier.walletAddress,
        supplier.name,
        supplier.companyName,
        { gasLimit: 3000000n }
      );

      await deployedContract.waitForDeployment();
      const contractAddress = await deployedContract.getAddress();

      // Step 2: Verify on SupplierRegistry
      const registry = new ethers.Contract(
        supplierRegistryAddress,
        supplierRegistryABI,
        signer
      );

      const tx = await registry.verifySupplier(
        supplier.walletAddress,
        { gasLimit: 200000n }
      );
      await tx.wait();

      // Step 3: Save real contract address to MongoDB
      await API.put(`/suppliers/verify/${supplier._id}`, {
        contractAddress
      });

      alert("Supplier Verified and Contract Deployed Successfully");
      loadSuppliers();

    } catch (error) {
      console.log(error);

      // With explicit gas limits set above, a genuine on-chain revert
      // should now surface a real reason (error.reason, or decoded from
      // error.data) instead of the vague "estimateGas" failure. Prefer
      // that real reason whenever ethers managed to extract one.
      const isUnexplainedRevert =
        error?.action === "estimateGas" && !error?.reason;

      let friendlyMessage;
      if (error?.reason) {
        friendlyMessage = "Contract deployment reverted: " + error.reason;
      } else if (isUnexplainedRevert) {
        friendlyMessage =
          "Contract deployment failed with no error reason from the network. " +
          "This usually means MetaMask is on the wrong network, the account " +
          "has insufficient Sepolia ETH for gas, or the RPC node rejected the " +
          "simulation. Double-check both and try again.";
      } else {
        friendlyMessage = "Contract deployment failed: " + error.message;
      }

      alert(
        friendlyMessage +
        "\n\nThe supplier was added, but is not yet verified. " +
        "Use the Verify button to try again."
      );
      loadSuppliers();
    }
  }

  // ── Add Supplier: submit ──────────────────────
  async function addSupplier() {
    const { name, email, password, companyName, walletAddress } = addForm;

    if (!name.trim() || !email.trim() || !password.trim() || !companyName.trim()) {
      alert("All fields are required");
      return;
    }

    // Wallet must be generated before submitting — the address flows
    // into both MongoDB and the smart contract constructor.
    if (!generatedWallet || !walletAddress) {
      alert("Please generate a wallet for this supplier first");
      return;
    }

    try {
      setAdding(true);

      const response = await API.post("/suppliers", {
        name:          name.trim(),
        email:         email.trim(),
        password,
        companyName:   companyName.trim(),
        walletAddress: walletAddress.trim()
      });

      closeAddModal();
      loadSuppliers();

      // Immediately continue into contract deployment — same flow,
      // one MetaMask prompt, no separate later step or blocking
      // dialog in between.
      const newSupplier = response.data.supplier;
      await deployAndVerify(newSupplier);

    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Failed to Add Supplier");
    } finally {
      setAdding(false);
    }
  }

  // ── Verify (manual retry path) ────────────────
  async function verifySupplier(supplier) {
    await deployAndVerify(supplier);
  }

  // ── Edit: open modal ──────────────────────────
  function openEdit(supplier) {
    setEditingSupplier(supplier);
    setEditName(supplier.name);
    setEditCompany(supplier.companyName);
  }

  function closeEdit() {
    setEditingSupplier(null);
    setEditName("");
    setEditCompany("");
  }

  // ── Edit: save changes ────────────────────────
  async function saveEdit() {
    if (!editName.trim() || !editCompany.trim()) {
      alert("Name and company cannot be empty");
      return;
    }

    try {
      setSaving(true);

      await API.put(`/suppliers/${editingSupplier._id}`, {
        name:        editName.trim(),
        companyName: editCompany.trim()
      });

      alert("Supplier Updated Successfully");
      closeEdit();
      loadSuppliers();

    } catch (error) {
      console.log(error);
      alert("Update Failed");
    } finally {
      setSaving(false);
    }
  }

  // ── Activate / Deactivate ─────────────────────
  async function toggleActive(supplier) {
    const action = supplier.isActive === false ? "activate" : "deactivate";
    const confirm_ = window.confirm(
      `Are you sure you want to ${action} ${supplier.name}?`
    );
    if (!confirm_) return;

    try {
      await API.put(`/suppliers/${supplier._id}/deactivate`, {
        isActive: supplier.isActive === false ? true : false
      });

      loadSuppliers();

    } catch (error) {
      console.log(error);
      alert("Status update failed");
    }
  }

  // ─────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────

  if (loading) {
    return (
      <div className="card loading-block">
        <span className="spinner" />
        Loading suppliers...
      </div>
    );
  }

  return (
    <div className="card">

      {/* Header */}
      <div className="card-header">
        <div>
          <h2>Supplier Management <span className="count-circle">{suppliers.length}</span></h2>
          <p>Verify and manage supplier accounts</p>
        </div>

        <div className="flex items-center gap-12">
          <button
            onClick={openAddModal}
            className="btn btn-primary btn-sm"
          >
            <FaPlus /> Add Supplier
          </button>
        </div>
      </div>

      {/* Table */}
      {suppliers.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><FaUsers /></div>
          <h3>No suppliers yet</h3>
          <p>Add your first supplier to get started.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table table-fixed">
            <colgroup>
              <col style={{ width: "14%" }} />
              <col style={{ width: "16%" }} />
              <col style={{ width: "30%" }} />
              <col style={{ width: "13%" }} />
              <col style={{ width: "12%" }} />
              <col style={{ width: "15%" }} />
            </colgroup>
            <thead>
              <tr>
                <th>Name</th>
                <th>Company</th>
                <th>Wallet</th>
                <th>Verified</th>
                <th>Active</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {suppliers.map((supplier) => (
                <tr key={supplier._id}>
                  <td><strong className="cell-truncate">{supplier.name}</strong></td>
                  <td className="cell-truncate">{supplier.companyName}</td>

                  <td className="mono" style={{ fontSize: "12px", wordBreak: "break-all" }}>
                    {supplier.walletAddress}
                  </td>

                  {/* Verified badge */}
                  <td>
                    <span className={`badge ${supplier.verifiedSupplier ? "badge-success" : "badge-warning"}`}>
                      <span className="badge-dot" />
                      {supplier.verifiedSupplier ? "Verified" : "Pending"}
                    </span>
                  </td>

                  {/* Active badge */}
                  <td>
                    <span className={`badge ${supplier.isActive === false ? "badge-error" : "badge-success"}`}>
                      <span className="badge-dot" />
                      {supplier.isActive === false ? "Inactive" : "Active"}
                    </span>
                  </td>

                  {/* Action buttons */}
                  <td>
                    <div
                      className="action-menu-wrap"
                      ref={openMenuId === supplier._id ? menuRef : null}
                    >
                      <button
                        onClick={(e) => handleToggleMenu(e, supplier._id)}
                        className="action-menu-trigger"
                        aria-label="Actions"
                        aria-expanded={openMenuId === supplier._id}
                      >
                        <FaEllipsisV />
                      </button>

                      {openMenuId === supplier._id && (
                        <div className={`action-menu action-menu-scroll${menuDirection === "up" ? " action-menu-up" : ""}`}>

                          {/* Verify — only shown when not yet verified */}
                          {!supplier.verifiedSupplier && (
                            <button
                              onClick={() => { setOpenMenuId(null); verifySupplier(supplier); }}
                              className="btn btn-primary btn-sm btn-block"
                            >
                              Verify
                            </button>
                          )}

                          {/* Edit — always available */}
                          <button
                            onClick={() => { setOpenMenuId(null); openEdit(supplier); }}
                            className="btn btn-secondary btn-sm btn-block"
                          >
                            Edit
                          </button>

                          {/* Activate / Deactivate — always available */}
                          <button
                            onClick={() => { setOpenMenuId(null); toggleActive(supplier); }}
                            className={`btn btn-sm btn-block ${supplier.isActive === false ? "btn-success" : "btn-danger"}`}
                          >
                            {supplier.isActive === false ? "Activate" : "Deactivate"}
                          </button>

                        </div>
                      )}
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      {editingSupplier && (
        <div className="modal-overlay" onClick={closeEdit}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-body">

              <div className="modal-header">
                <h3>Edit Supplier</h3>
                <button className="modal-close" onClick={closeEdit} aria-label="Close">
                  <FaTimes />
                </button>
              </div>

              <div className="field">
                <label className="field-label">Supplier Name</label>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="input"
                  placeholder="Supplier name"
                />
              </div>

              <div className="field">
                <label className="field-label">Company Name</label>
                <input
                  value={editCompany}
                  onChange={(e) => setEditCompany(e.target.value)}
                  className="input"
                  placeholder="Company name"
                />
              </div>

              <div className="modal-actions">
                <button
                  onClick={saveEdit}
                  disabled={saving}
                  className="btn btn-primary btn-block"
                >
                  {saving ? <span className="btn-spinner" /> : "Save Changes"}
                </button>

                <button
                  onClick={closeEdit}
                  className="btn btn-outline btn-block"
                >
                  Cancel
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Add Supplier Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={closeAddModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-body">

              <div className="modal-header">
                <h3>Add Supplier</h3>
                <button className="modal-close" onClick={closeAddModal} aria-label="Close">
                  <FaTimes />
                </button>
              </div>

              <div className="field">
                <label className="field-label">Supplier Name</label>
                <input
                  name="name"
                  value={addForm.name}
                  onChange={handleAddFormChange}
                  className="input"
                  placeholder="Supplier name"
                />
              </div>

              <div className="field">
                <label className="field-label">Email</label>
                <input
                  name="email"
                  type="email"
                  value={addForm.email}
                  onChange={handleAddFormChange}
                  className="input"
                  placeholder="supplier@example.com"
                />
              </div>

              <div className="field">
                <label className="field-label">Password</label>
                <input
                  name="password"
                  type="password"
                  value={addForm.password}
                  onChange={handleAddFormChange}
                  className="input"
                  placeholder="Temporary password"
                />
              </div>

              <div className="field">
                <label className="field-label">Company Name</label>
                <input
                  name="companyName"
                  value={addForm.companyName}
                  onChange={handleAddFormChange}
                  className="input"
                  placeholder="Company name"
                />
              </div>

              {checkingBalances && (
                <div className="callout callout-info" style={{ marginBottom: 16 }}>
                  Checking wallet balances…
                </div>
              )}

              {!checkingBalances && balanceWarnings.length > 0 && (
                <div className="callout callout-warning" style={{ flexDirection: "column", marginBottom: 16 }}>
                  {balanceWarnings.map((msg, i) => (
                    <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                      <FaExclamationTriangle style={{ marginTop: 2, flexShrink: 0 }} />
                      <span>{msg}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="modal-actions">
                <button
                  onClick={addSupplier}
                  disabled={adding}
                  className="btn btn-primary btn-block"
                >
                  {adding ? <span className="btn-spinner" /> : (
                    <>
                      <FaCheckCircle /> Add Supplier
                    </>
                  )}
                </button>

                <button
                  onClick={closeAddModal}
                  className="btn btn-outline btn-block"
                >
                  Cancel
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default SupplierManagement;
