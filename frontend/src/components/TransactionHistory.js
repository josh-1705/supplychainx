import { useEffect, useState } from "react";
import { FaExternalLinkAlt, FaHistory } from "react-icons/fa";
import API from "../services/api";

function TransactionHistory() {

  const [transactions, setTransactions] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [supplierNames, setSupplierNames] = useState({}); // companyName -> name (Admin only)

  const role = localStorage.getItem("role");

  useEffect(() => {
    loadTransactions();

    // Admin view shows the transaction table's supplier field as the
    // supplier's name rather than their company name — build a lookup
    // from the existing /suppliers list to resolve it.
    if (role !== "Supplier") {
      loadSupplierNames();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function loadSupplierNames() {
    try {
      const response = await API.get("/suppliers");
      const map = {};
      response.data.forEach((supplier) => {
        map[supplier.companyName] = supplier.name;
      });
      setSupplierNames(map);
    } catch (error) {
      console.log(error);
    }
  }

  async function loadTransactions() {
    try {
      const response = await API.get("/transactions");
      setTransactions(response.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  // ── Truncate txHash for display ───────────────
  function shortHash(hash) {
    if (!hash) return "—";
    return hash.slice(0, 8) + "..." + hash.slice(-6);
  }

  // ── Open txHash on Sepolia Etherscan ──────────
  function openEtherscan(hash) {
    if (!hash) return;
    window.open(
      `https://sepolia.etherscan.io/tx/${hash}`,
      "_blank"
    );
  }

  return (
    <div className="card">

      {/* Header */}
      <div className="card-header">
        <div>
          <h2>Transaction History <span className="count-circle">{transactions.length}</span></h2>
          <p>
            {role === "Supplier"
              ? "Your supply transaction log"
              : "Complete supply activity log — all suppliers"}
          </p>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="loading-block">
          <span className="spinner" />
          Loading transactions...
        </div>
      )}

      {/* Empty state */}
      {!loading && transactions.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon"><FaHistory /></div>
          <h3>No transactions yet</h3>
          <p>On-chain activity will show up here as supplies are recorded.</p>
        </div>
      )}

      {/* Table */}
      {!loading && transactions.length > 0 && (
        <div className="table-wrap">
          <table className="table" style={{ minWidth: "850px" }}>
            <thead>
              <tr>
                <th>Supply ID</th>
                {role !== "Supplier" && <th>Supplier</th>}
                <th>Action</th>
                <th>Tx Hash</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((tx) => (
                <tr key={tx._id}>
                  {/* Supply ID */}
                  <td><strong>{tx.shipmentId || "—"}</strong></td>

                  {/* Supplier — Admin sees the supplier's name (not company name) */}
                  {role !== "Supplier" && (
                    <td>{supplierNames[tx.supplierId] || tx.supplierId || "—"}</td>
                  )}

                  {/* Action badge */}
                  <td>
                    <span className="badge badge-success">
                      <span className="badge-dot" />
                      {tx.action || "Supply Created"}
                    </span>
                  </td>

                  {/* txHash — clickable link to Etherscan */}
                  <td>
                    {tx.txHash ? (
                      <button
                        onClick={() => openEtherscan(tx.txHash)}
                        title={tx.txHash}
                        className="mono"
                        style={{
                          color: "var(--color-primary)",
                          background: "none",
                          border: "none",
                          padding: 0,
                          fontSize: "13px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          textDecoration: "underline"
                        }}
                      >
                        {shortHash(tx.txHash)}
                        <FaExternalLinkAlt size={10} />
                      </button>
                    ) : (
                      <span className="badge badge-neutral">Pending</span>
                    )}
                  </td>

                  {/* Date */}
                  <td className="text-muted">
                    {new Date(tx.createdAt).toLocaleString()}
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}

export default TransactionHistory;
