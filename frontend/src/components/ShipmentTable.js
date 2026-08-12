import { useState, useRef, useEffect } from "react";
import { FaBoxOpen, FaEllipsisV } from "react-icons/fa";
import API from "../services/api";

function ShipmentTable({
  shipments,
  refreshShipments,
  role
}) {

  // ── Row action dropdown state ─────────────────
  const [openMenuId, setOpenMenuId] = useState(null);
  const [menuDirection, setMenuDirection] = useState("down");
  const menuRef = useRef(null);

  // Opens/closes the dropdown, flipping it upward when there isn't
  // enough room below the trigger (e.g. for rows near the bottom of
  // the table) so the menu never renders partly off-screen.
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

  async function updateStatus(
    id,
    currentStatus
  ) {

    try {

      let newStatus = "Delivered";

      if (
        currentStatus === "Pending"
      ) {

        newStatus = "In Transit";

      } else if (
        currentStatus === "In Transit"
      ) {

        newStatus = "Delivered";
      }

      await API.put(

        `/shipments/${id}`,

        {
          status: newStatus
        }

      );

      refreshShipments();
      setOpenMenuId(null);

    } catch (error) {

      console.log(error);
    }
  }

  function getStatusBadgeClass(status) {
    switch (status) {
      case "Pending":
        return "badge badge-info";
      case "In Transit":
        return "badge badge-warning";
      case "Delivered":
        return "badge badge-success";
      default:
        return "badge badge-neutral";
    }
  }

  return (

    <div className="card">

      <div className="card-header">

        <div>
          <h2>Live Shipments <span className="count-circle">{shipments.length}</span></h2>
          <p>Supplier shipment monitoring</p>
        </div>

      </div>

      {
        shipments.length === 0
          ?
          <div className="empty-state">
            <div className="empty-state-icon"><FaBoxOpen /></div>
            <h3>No shipments yet</h3>
            <p>Shipments will appear here once a supplier creates one.</p>
          </div>
          :
          <div className="table-wrap">
            <table className="table">

              <thead>
                <tr>
                  <th>Shipment ID</th>
                  <th>Product</th>
                  {role !== "Supplier" && <th>Supplier</th>}
                  <th>Status</th>
                  <th>Location</th>
                  <th>Wallet</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {
                  shipments.map((item) => (

                    <tr key={item._id}>

                      <td><strong>{item.shipmentId}</strong></td>

                      <td>{item.product}</td>

                      {role !== "Supplier" && <td>{item.supplierName || "N/A"}</td>}

                      <td>
                        <span className={getStatusBadgeClass(item.status)}>
                          <span className="badge-dot" />
                          {item.status}
                        </span>
                      </td>

                      <td>{item.location}</td>

                      <td className="mono" style={{ fontSize: "13px" }}>
                        {
                          item.walletAddress
                            ? `${item.walletAddress.slice(0, 6)}...${item.walletAddress.slice(-4)}`
                            : "N/A"
                        }
                      </td>

                      <td>
                        {
                          role === "Admin" || role === "Supplier"
                            ?
                            <div
                              className="action-menu-wrap"
                              ref={openMenuId === item._id ? menuRef : null}
                            >
                              <button
                                onClick={(e) => handleToggleMenu(e, item._id)}
                                className="action-menu-trigger"
                                aria-label="Actions"
                                aria-expanded={openMenuId === item._id}
                              >
                                <FaEllipsisV />
                              </button>

                              {openMenuId === item._id && (
                                <div className={`action-menu${menuDirection === "up" ? " action-menu-up" : ""}`}>
                                  <button
                                    disabled={item.status === "Delivered"}
                                    onClick={() => updateStatus(item._id, item.status)}
                                    className={`btn btn-sm btn-block ${item.status === "Delivered" ? "btn-outline" : "btn-primary"}`}
                                  >
                                    {item.status === "Delivered" ? "Completed" : "Update"}
                                  </button>
                                </div>
                              )}
                            </div>
                            :
                            <span className="text-muted" style={{ fontWeight: 500, fontSize: "13px" }}>
                              Tracking Enabled
                            </span>
                        }
                      </td>

                    </tr>

                  ))
                }
              </tbody>

            </table>
          </div>
      }

    </div>

  );
}

export default ShipmentTable;
