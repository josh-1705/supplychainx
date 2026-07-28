import { FaBoxes, FaCheckCircle, FaClock, FaShippingFast } from "react-icons/fa";

function AnalyticsCards({ shipments }) {

  const totalShipments = shipments.length;

  const deliveredShipments = shipments.filter(
    (item) => item.status === "Delivered"
  ).length;

  const pendingShipments = shipments.filter(
    (item) => item.status === "Pending"
  ).length;

  const inTransitShipments = shipments.filter(
    (item) => item.status === "In Transit"
  ).length;

  const cards = [
    {
      label: "Total Shipments",
      value: totalShipments,
      icon: <FaBoxes />,
      iconBg: "var(--color-indigo-light)",
      iconColor: "var(--color-indigo)"
    },
    {
      label: "Delivered",
      value: deliveredShipments,
      icon: <FaCheckCircle />,
      iconBg: "var(--color-success-bg)",
      iconColor: "var(--color-success)"
    },
    {
      label: "Pending",
      value: pendingShipments,
      icon: <FaClock />,
      iconBg: "var(--color-warning-bg)",
      iconColor: "var(--color-warning)"
    },
    {
      label: "In Transit",
      value: inTransitShipments,
      icon: <FaShippingFast />,
      iconBg: "var(--color-info-bg)",
      iconColor: "var(--color-info)"
    }
  ];

  return (
    <div className="stat-grid">
      {cards.map((card) => (
        <div className="stat-card" key={card.label}>
          <div className="stat-card-top">
            <span className="stat-label">{card.label}</span>
            <span
              className="stat-icon"
              style={{ background: card.iconBg, color: card.iconColor }}
            >
              {card.icon}
            </span>
          </div>
          <div className="stat-value">{card.value}</div>
        </div>
      ))}
    </div>
  );
}

export default AnalyticsCards;
