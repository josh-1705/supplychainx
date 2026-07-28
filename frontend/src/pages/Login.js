import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaEnvelope, FaLock, FaArrowRight, FaCheckCircle } from "react-icons/fa";
import API from "../services/api";

function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function loginUser() {

    if (!email || !password) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post(
        "/auth/login",
        {
          email,
          password
        }
      );

      localStorage.setItem(
        "token",
        response.data.token
      );

      localStorage.setItem(
        "role",
        response.data.role
      );

      localStorage.setItem(
        "name",
        response.data.name
      );

      localStorage.setItem(
        "companyName",
        response.data.companyName || ""
      );

      localStorage.setItem(
        "walletAddress",
        response.data.walletAddress || ""
      );

      localStorage.setItem(
        "supplierContract",
        response.data.supplierContract || ""
      );

      localStorage.setItem(
        "verifiedSupplier",
        response.data.verifiedSupplier
      );

      toast.success("Login Successful");

      navigate("/dashboard");


    } catch (error) {

      console.error(error);

      toast.error(
        error?.response?.data?.message ||
        "Invalid Credentials"
      );

    } finally {
      setLoading(false);
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      loginUser();
    }
  };

  const disabled = !email || !password || loading;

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

        <h2>Track every shipment, verified on-chain.</h2>
        <p>
          Manage suppliers, monitor live shipments, and keep an immutable
          record of every transaction — all from one dashboard.
        </p>

        <div className="auth-feature-list">
          <div className="auth-feature">
            <span className="auth-feature-icon"><FaCheckCircle /></span>
            Real-time shipment tracking
          </div>
          <div className="auth-feature">
            <span className="auth-feature-icon"><FaCheckCircle /></span>
            Blockchain-verified suppliers
          </div>
          <div className="auth-feature">
            <span className="auth-feature-icon"><FaCheckCircle /></span>
            Transparent transaction history
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-card fade-in">

          <h1>Welcome back</h1>
          <p className="auth-sub">Sign in to your SupplyChainX account</p>

          <div className="field">
            <label className="field-label" htmlFor="login-email">Email address</label>
            <div className="input-wrap">
              <span className="input-icon"><FaEnvelope /></span>
              <input
                id="login-email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={handleKeyPress}
                className="input has-icon"
                autoComplete="email"
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="login-password">Password</label>
            <div className="input-wrap">
              <span className="input-icon"><FaLock /></span>
              <input
                id="login-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleKeyPress}
                className="input has-icon"
                autoComplete="current-password"
              />
            </div>
          </div>

          <button
            onClick={loginUser}
            disabled={disabled}
            className="btn btn-primary btn-block"
            style={{ marginTop: "8px", padding: "13px" }}
          >
            {loading ? (
              <span className="btn-spinner" />
            ) : (
              <>
                Sign in <FaArrowRight />
              </>
            )}
          </button>

          <p className="auth-footer-link">
            Don't have an account?{" "}
            <Link to="/register">Create one</Link>
          </p>

        </div>
      </div>

    </div>
  );
}

export default Login;
