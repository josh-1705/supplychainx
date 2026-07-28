import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from "recharts";

function Analytics({ shipments = [] }) {

  const pending = shipments.filter(
    item => item.status === "Pending"
  ).length;

  const delivered = shipments.filter(
    item => item.status === "Delivered"
  ).length;

  const inTransit = shipments.filter(
    item => item.status === "In Transit"
  ).length;

  const pieData = [
    { name: "Pending", value: pending },
    { name: "In Transit", value: inTransit },
    { name: "Delivered", value: delivered }
  ];

  const COLORS = [
    "#f59e0b",
    "#2563eb",
    "#16a34a"
  ];

  const barData = [
    { status: "Pending", count: pending },
    { status: "In Transit", count: inTransit },
    { status: "Delivered", count: delivered }
  ];


  const supplierData = Object.values(
    shipments.reduce((acc, item) => {

      const supplier =
        item.companyName ||
        item.supplierName ||
        "Unknown";

      if (!acc[supplier]) {

        acc[supplier] = {
          supplier,
          shipments: 0
        };

      }

      acc[supplier].shipments++;

      return acc;

    }, {})
  );

  const axisTick = { fill: "var(--color-slate-500)", fontSize: 12.5 };
  const tooltipStyle = {
    borderRadius: 10,
    border: "1px solid #e2e8f0",
    boxShadow: "0 6px 20px rgba(15,23,42,0.1)",
    fontSize: 13
  };

  return (
    <div style={{ display: "grid", gap: "24px", marginTop: "8px" }}>

      {/* PIE CHART */}
      <div className="card" style={{ marginTop: 0 }}>

        <div className="card-header">
          <div>
            <h2>Shipment Status Distribution</h2>
            <p>Share of shipments by current status</p>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={320}>
          <PieChart>

            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={64}
              outerRadius={104}
              paddingAngle={3}
              label
            >
              {pieData.map((entry, index) => (
                <Cell key={index} fill={COLORS[index]} stroke="#fff" strokeWidth={2} />
              ))}
            </Pie>

            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 13 }} />

          </PieChart>
        </ResponsiveContainer>

      </div>

      {/* STATUS BAR CHART */}
      <div className="card" style={{ marginTop: 0 }}>

        <div className="card-header">
          <div>
            <h2>Shipment Status Overview</h2>
            <p>Total shipment count per status</p>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={barData}>

            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="status" tick={axisTick} axisLine={{ stroke: "#e2e8f0" }} tickLine={false} />
            <YAxis tick={axisTick} axisLine={{ stroke: "#e2e8f0" }} tickLine={false} allowDecimals={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(37,99,235,0.06)" }} />
            <Legend wrapperStyle={{ fontSize: 13 }} />

            <Bar
              dataKey="count"
              fill="#2563eb"
              radius={[8, 8, 0, 0]}
              maxBarSize={64}
            />

          </BarChart>
        </ResponsiveContainer>

      </div>

      {/* ADMIN ONLY */}
      {
        localStorage.getItem("role") !== "Supplier" && (

          <div className="card" style={{ marginTop: 0 }}>

            <div className="card-header">
              <div>
                <h2>Shipments By Supplier</h2>
                <p>Volume of shipments recorded per supplier company</p>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={supplierData}>

                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="supplier" tick={axisTick} axisLine={{ stroke: "#e2e8f0" }} tickLine={false} />
                <YAxis tick={axisTick} axisLine={{ stroke: "#e2e8f0" }} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(22,163,74,0.06)" }} />
                <Legend wrapperStyle={{ fontSize: 13 }} />

                <Bar
                  dataKey="shipments"
                  fill="#16a34a"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={64}
                />

              </BarChart>
            </ResponsiveContainer>

          </div>

        )
      }

    </div>
  );
}

export default Analytics;
