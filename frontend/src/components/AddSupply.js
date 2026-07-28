import { useState } from "react";
import { ethers } from "ethers";
import { FaHashtag, FaBoxOpen, FaMapMarkerAlt, FaPlus } from "react-icons/fa";
import API from "../services/api";
import { supplyContractABI } from "../supplyContract";

function AddSupply({ refreshSupplies }) {

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    supplyId:  "",
    product:   "",
    status:    "Pending",
    location:  ""
  });

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function addSupply(e) {
    e.preventDefault();

    if (!window.ethereum) {
      alert("Please install MetaMask");
      return;
    }

    const walletAddress      = localStorage.getItem("walletAddress");
    const supplierContract   = localStorage.getItem("supplierContract");

    if (!supplierContract) {
      alert("No supplier contract found. Please contact the Admin to verify your account.");
      return;
    }

    try {
      setLoading(true);

      // ── Step 1: Save supply record to MongoDB ──
      const response = await API.post("/shipments", {
        ...form,
        shipmentId: form.supplyId,   // backend still uses shipmentId field
        walletAddress
      });

      const savedSupply = response.data.shipment;

      // ── Step 2: Record on-chain via MetaMask ───
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer   = await provider.getSigner();

      const contract = new ethers.Contract(
        supplierContract,
        supplyContractABI,
        signer
      );

      const tx = await contract.recordSupply(
        savedSupply.shipmentId,
        savedSupply.product,
        savedSupply.location
      );

      const receipt = await tx.wait();

      // ── Step 3: Store txHash back in MongoDB ───
      await API.put(`/shipments/${savedSupply._id}/txhash`, {
        txHash: receipt.hash
      });

      alert("Supply Created Successfully");

      setForm({
        supplyId:  "",
        product:   "",
        status:    "Pending",
        location:  ""
      });

      refreshSupplies();

    } catch (error) {
      console.log(error);
      alert("Supply Creation Failed");

    } finally {
      setLoading(false);
    }
  }

  // ── Supplier info bar ─────────────────────────
  const supplierName     = localStorage.getItem("name");
  const supplierContract = localStorage.getItem("supplierContract");

  return (
    <div className="card">

      <div className="card-header" style={{ marginBottom: "20px" }}>
        <div>
          <h2>Create Supply</h2>
          <p>Create a supply record for this supplier. Each submission is recorded on-chain.</p>
        </div>
      </div>

      {/* Supplier contract info strip */}
      <div className="flex flex-wrap gap-16 tile" style={{ marginBottom: "24px" }}>
        <div>
          <div className="tile-label">Supplier</div>
          <div className="tile-value" style={{ fontSize: "14px" }}>{supplierName}</div>
        </div>
        <div>
          <div className="tile-label">Contract</div>
          <div className="tile-value mono" style={{ fontSize: "12px", wordBreak: "break-all", fontWeight: 600 }}>
            {supplierContract || "No contract assigned"}
          </div>
        </div>
      </div>

      <form onSubmit={addSupply}>
        <div className="form-grid">

          <div className="field" style={{ marginBottom: 0 }}>
            <label className="field-label">Supply ID</label>
            <div className="input-wrap">
              <span className="input-icon"><FaHashtag /></span>
              <input
                type="text"
                name="supplyId"
                placeholder="SUP-1024"
                value={form.supplyId}
                onChange={handleChange}
                required
                className="input has-icon"
              />
            </div>
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <label className="field-label">Product name</label>
            <div className="input-wrap">
              <span className="input-icon"><FaBoxOpen /></span>
              <input
                type="text"
                name="product"
                placeholder="e.g. Steel Rods"
                value={form.product}
                onChange={handleChange}
                required
                className="input has-icon"
              />
            </div>
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <label className="field-label">Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="input"
            >
              <option value="Pending">Pending</option>
              <option value="In Transit">In Transit</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <label className="field-label">Location</label>
            <div className="input-wrap">
              <span className="input-icon"><FaMapMarkerAlt /></span>
              <input
                type="text"
                name="location"
                placeholder="e.g. Chennai Port"
                value={form.location}
                onChange={handleChange}
                required
                className="input has-icon"
              />
            </div>
          </div>

        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary"
          style={{ marginTop: "24px" }}
        >
          {loading ? <span className="btn-spinner" /> : <FaPlus />}
          {loading ? "Creating..." : "Create Supply"}
        </button>

      </form>
    </div>
  );
}

export default AddSupply;
