import { useState, useEffect } from "react";
import { ethers } from "ethers";
import io from "socket.io-client";
import {
  FaWallet,
  FaNetworkWired,
  FaCircle,
  FaLock
} from "react-icons/fa";

import Sidebar            from "../components/Sidebar";
import AnalyticsCards     from "../components/AnalyticsCards";
import ShipmentTable      from "../components/ShipmentTable";
import AddSupply          from "../components/AddSupply";        // renamed
import Analytics          from "../components/Analytics";
import SupplierManagement from "../components/SupplierManagement";
import TransactionHistory from "../components/TransactionHistory";
import API                from "../services/api";

// removed: Staking, Governance, AddShipment

const socket = io("http://localhost:5000");

const PAGE_META = {
  shipments: {
    title: "Supplies",
    subtitle: "Create and track supply shipments"
  },
  wallet: {
    title: "Wallet",
    subtitle: "Manage your connected blockchain wallet"
  },
  transactions: {
    title: "Transactions",
    subtitle: "On-chain activity log"
  },
  reports: {
    title: "Dashboard",
    subtitle: "Full analytics across all supplies and transactions"
  },
  suppliers: {
    title: "Suppliers",
    subtitle: "Manage supplier accounts and verification"
  }
};

function Dashboard() {

  const role = localStorage.getItem("role");
  const name = localStorage.getItem("name");

  const [shipments,    setShipments]    = useState([]);
  const [wallet,       setWallet]       = useState(localStorage.getItem("wallet") || "");
  const [network,      setNetwork]      = useState("");
  const [activePage,   setActivePage]   = useState("reports");
  const [sidebarOpen,  setSidebarOpen]  = useState(true);

  // ── Fixed: dependency array added to prevent infinite loop ──
  useEffect(() => {

    fetchShipments();

    socket.on("shipmentAdded",   fetchShipments);
    socket.on("shipmentUpdated", fetchShipments);

    return () => {
      socket.off("shipmentAdded",   fetchShipments);
      socket.off("shipmentUpdated", fetchShipments);
    };

  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function connectWallet() {
    try {
      if (!window.ethereum) {
        alert("Please install MetaMask");
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts"
      });

      const provider       = new ethers.BrowserProvider(window.ethereum);
      const currentNetwork = await provider.getNetwork();

      setWallet(accounts[0]);
      setNetwork(currentNetwork.name);
      localStorage.setItem("wallet", accounts[0]);

    } catch (error) {
      console.log(error);
    }
  }

  async function fetchShipments() {
    try {
      const response    = await API.get("/shipments");
      const allShipments = response.data;

      if (role === "Supplier") {
        const supplierName    = localStorage.getItem("name");
        const supplierCompany = localStorage.getItem("companyName");

        setShipments(
          allShipments.filter(
            item =>
              item.supplierName === supplierName &&
              item.companyName  === supplierCompany
          )
        );
      } else {
        setShipments(allShipments);
      }

    } catch (error) {
      console.log(error);
    }
  }

  function renderPage() {
    switch (activePage) {

      // ── Supplies (was Shipments) ─────────────────
      case "shipments":
        return (
          <>
            {/* Only Suppliers create supplies — each supply is recorded
                against that supplier's own on-chain contract. Admins
                have no supplierContract and only need oversight, via
                the table below. */}
            {role === "Supplier" && (
              <AddSupply refreshSupplies={fetchShipments} />
            )}
            <ShipmentTable
              shipments={shipments}
              refreshShipments={fetchShipments}
              role={role}
            />
          </>
        );

      // ── Supplier management ──────────────────────
      case "suppliers":
        return role === "Admin"
          ? <SupplierManagement />
          : <AccessDenied />;

      // ── Transactions ─────────────────────────────
      case "transactions":
        return <TransactionHistory />;

      // ── Dashboard (formerly "Reports & Dashboard") ──
      case "reports":
        return (
          <>
            <AnalyticsCards shipments={shipments} />
            <Analytics      shipments={shipments} />
            <TransactionHistory />
          </>
        );

      // ── Wallet ───────────────────────────────────
      case "wallet":
        return (
          <div className="card">
            <div className="card-header">
              <div>
                <h2>Wallet Details</h2>
                <p>Your connected blockchain identity</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="tile">
                <div className="tile-label">
                  <FaWallet style={{ marginRight: "6px" }} />
                  Wallet Address
                </div>
                <div className="tile-value" style={{ fontSize: "14px", wordBreak: "break-word" }}>
                  {wallet || "Wallet Not Connected"}
                </div>
              </div>

              <div className="tile">
                <div className="tile-label">
                  <FaNetworkWired style={{ marginRight: "6px" }} />
                  Blockchain Network
                </div>
                <div className="tile-value" style={{ fontSize: "14px" }}>
                  {network || "Not Connected"}
                </div>
              </div>

              <div className="tile">
                <div className="tile-label">
                  <FaCircle style={{ marginRight: "6px", fontSize: "8px" }} />
                  Wallet Status
                </div>
                <div
                  className="tile-value"
                  style={{ fontSize: "14px", color: wallet ? "var(--color-success)" : "var(--color-error)" }}
                >
                  {wallet ? "Connected" : "Disconnected"}
                </div>
              </div>
            </div>

            <button
              onClick={connectWallet}
              className="btn btn-primary"
              style={{ marginTop: "26px" }}
            >
              <FaWallet />
              {wallet ? "Reconnect Wallet" : "Connect MetaMask"}
            </button>
          </div>
        );

      default:
        return null;
    }
  }

  const meta = PAGE_META[activePage] || PAGE_META.reports;
  const initials = (name || "?").trim().charAt(0).toUpperCase();

  return (
    <div className="app-shell">

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className={`app-main${sidebarOpen ? "" : " is-collapsed"}`}>

        <div className="topbar">
          <div className="topbar-title">
            <h1>{meta.title}</h1>
            <p>{meta.subtitle}</p>
          </div>

          <div className="topbar-user">
            <div className="topbar-avatar">{initials}</div>
            <div className="topbar-user-info">
              <strong>{name}</strong>
              <span>{role}</span>
            </div>
          </div>
        </div>

        <div className="app-content fade-in">

          {renderPage()}

        </div>

      </div>
    </div>
  );
}

function AccessDenied() {
  return (
    <div className="card" style={{ textAlign: "center", padding: "56px 32px" }}>
      <div className="empty-state-icon" style={{ margin: "0 auto 16px", background: "var(--color-error-bg)", color: "var(--color-error)" }}>
        <FaLock />
      </div>
      <h2 style={{ color: "var(--color-error)", fontSize: "18px", marginBottom: "8px" }}>Access Denied</h2>
      <p className="text-muted">
        You do not have permission to access this section.
      </p>
    </div>
  );
}

export default Dashboard;
