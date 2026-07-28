import {
  FaTruck,
  FaWallet,
  FaExchangeAlt,
  FaBars,
  FaSignOutAlt,
  FaUsers,
  FaChartPie
} from "react-icons/fa";

function Sidebar({
  activePage,
  setActivePage,
  sidebarOpen,
  setSidebarOpen
}) {

  const role = localStorage.getItem("role");

  function logout() {
    localStorage.clear();
    window.location.href = "/";
  }

  const menuItems = [

    {
      id:    "reports",
      label: "Dashboard",
      icon:  <FaChartPie />
    },

    {
      id: "shipments",
      label: "Supplies",
      icon: <FaTruck />
    },

    {
      id: "wallet",
      label: "Wallet",
      icon: <FaWallet />
    },


    {
      id: "transactions",
      label: "Transactions",
      icon: <FaExchangeAlt />
    }


  ];

  // Admin only pages
  if (role === "Admin") {

    menuItems.push({
      id: "suppliers",
      label: "Suppliers",
      icon: <FaUsers />
    });

  }

  return (

    <aside className={`sidebar${sidebarOpen ? "" : " is-collapsed"}`}>

      <div>

        <div className="sidebar-header">

          {sidebarOpen && (

            <div className="sidebar-brand">
              <div className="sidebar-brand-mark">SX</div>
              <div className="sidebar-brand-text">
                <h1>SupplyChainX</h1>
                <p>Web3 Logistics</p>
              </div>
            </div>

          )}

          {!sidebarOpen && (
            <div className="sidebar-brand" style={{ margin: "0 auto" }}>
              <div className="sidebar-brand-mark">SX</div>
            </div>
          )}

        </div>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="sidebar-toggle"
          aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          style={{ marginBottom: "18px" }}
        >
          <FaBars />
        </button>

        <nav className="sidebar-nav" aria-label="Primary">

          {menuItems.map((item) => (

            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`nav-item${activePage === item.id ? " is-active" : ""}`}
              aria-current={activePage === item.id ? "page" : undefined}
              title={!sidebarOpen ? item.label : undefined}
            >
              <span className="nav-item-icon">{item.icon}</span>
              {sidebarOpen && (
                <span className="nav-item-label">{item.label}</span>
              )}
            </button>

          ))}

        </nav>

      </div>

      <div className="sidebar-footer">
        <button
          onClick={logout}
          className="btn-logout"
          aria-label="Logout"
        >
          <FaSignOutAlt />
          {sidebarOpen && "Logout"}
        </button>
      </div>

    </aside>

  );
}

export default Sidebar;
