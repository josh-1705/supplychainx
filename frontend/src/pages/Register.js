import { useState } from "react";
import { Link } from "react-router-dom";
import { ethers } from "ethers";
import API from "../services/api";
import toast from "react-hot-toast";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaBuilding,
  FaWallet,
  FaCheckCircle
} from "react-icons/fa";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Supplier");
  const [companyName, setCompanyName] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function connectWallet() {
    try {
      setConnecting(true);

      if (!window.ethereum) {
        alert("Please install MetaMask");
        return;
      }

      const provider = new ethers.BrowserProvider(
        window.ethereum
      );

      await provider.send(
        "eth_requestAccounts",
        []
      );

      const signer =
        await provider.getSigner();

      const address =
        await signer.getAddress();

      setWalletAddress(address);

      alert("Wallet Connected");
    } catch (error) {
      console.log(error);

      alert(
        "Wallet Connection Failed"
      );
    } finally {
      setConnecting(false);
    }
  }

  async function registerUser() {
    try {
      setSubmitting(true);

      await API.post(
        "/auth/register",
        {
          name,
          email,
          password,
          role,
          companyName,
          walletAddress,
        }
      );

      toast.success(
        "Registration Successful"
      );

      window.location.href = "/";
    } catch (error) {
      console.log(error);

      toast.error(
        "Registration Failed"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-screen">

      <div className="auth-panel">
        <div className="auth-panel-mark">
          <div className="sidebar-brand-mark">SX</div>
          <div>
            <h1 style={{ fontSize: "16px", fontWeight: 700 }}>SupplyChainX</h1>
            <p style={{ fontSize: "12px", color: "var(--color-slate-400)" }}>
              Web3 Logistics Platform
            </p>
          </div>
        </div>

        <h2>Join a transparent, verifiable supply network.</h2>
        <p>
          Register as a supplier or administrator to start recording
          shipments and verifying suppliers on-chain.
        </p>

        <div className="auth-feature-list">
          <div className="auth-feature">
            <span className="auth-feature-icon"><FaCheckCircle /></span>
            Connect your own wallet
          </div>
          <div className="auth-feature">
            <span className="auth-feature-icon"><FaCheckCircle /></span>
            Role-based dashboard access
          </div>
          <div className="auth-feature">
            <span className="auth-feature-icon"><FaCheckCircle /></span>
            Full audit trail, always visible
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-card fade-in" style={{ maxWidth: "420px" }}>

          <h1>Create account</h1>
          <p className="auth-sub">Set up your SupplyChainX profile</p>

          <div className="field">
            <label className="field-label" htmlFor="reg-name">Full name</label>
            <div className="input-wrap">
              <span className="input-icon"><FaUser /></span>
              <input
                id="reg-name"
                type="text"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input has-icon"
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="reg-email">Email address</label>
            <div className="input-wrap">
              <span className="input-icon"><FaEnvelope /></span>
              <input
                id="reg-email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input has-icon"
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="reg-password">Password</label>
            <div className="input-wrap">
              <span className="input-icon"><FaLock /></span>
              <input
                id="reg-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input has-icon"
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="reg-company">Company name</label>
            <div className="input-wrap">
              <span className="input-icon"><FaBuilding /></span>
              <input
                id="reg-company"
                type="text"
                placeholder="Acme Logistics"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="input has-icon"
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="reg-wallet">Wallet address</label>
            <div className="input-wrap">
              <span className="input-icon"><FaWallet /></span>
              <input
                id="reg-wallet"
                type="text"
                placeholder="Not connected yet"
                value={walletAddress}
                readOnly
                className="input has-icon input-readonly"
              />
            </div>
          </div>

          <button
            onClick={connectWallet}
            disabled={connecting}
            className="btn btn-secondary btn-block"
            style={{ marginBottom: "16px" }}
          >
            {connecting ? (
              <span className="btn-spinner" />
            ) : walletAddress ? (
              <>
                <FaCheckCircle /> Wallet connected
              </>
            ) : (
              <>
                <FaWallet /> Connect MetaMask
              </>
            )}
          </button>

          <div className="field">
            <label className="field-label" htmlFor="reg-role">Account type</label>
            <select
              id="reg-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="input"
            >
              <option value="Supplier">Supplier</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <button
            onClick={registerUser}
            disabled={submitting}
            className="btn btn-primary btn-block"
            style={{ marginTop: "8px", padding: "13px" }}
          >
            {submitting ? <span className="btn-spinner" /> : "Create account"}
          </button>

          <p className="auth-footer-link">
            Already have an account?{" "}
            <Link to="/">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
