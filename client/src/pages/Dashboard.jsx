import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  PackageCheck,
  PackageOpen,
  Plus,
  RefreshCw,
  ArrowRight,
  Truck,
  LogOut,
} from "lucide-react";

import { getUserShipments } from "../services/dashboardService";
import { useAuth } from "../context/AuthContext";

import "../styles/Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [loggingOut, setLoggingOut] = useState(false);

  const [outgoingShipments, setOutgoingShipments] = useState([]);
  const [incomingShipments, setIncomingShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchShipments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getUserShipments();

      setOutgoingShipments(response.data.outgoingShipments || []);

      setIncomingShipments(response.data.incomingShipments || []);
    } catch (err) {
      console.error("Dashboard Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your shipments. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };
  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await logout();

      navigate("/logistics", { replace: true });
    } catch (error) {
      console.error("Logout Error:", error);

      setError("Unable to logout. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  const getStatusClass = (status) => {
    return status?.toLowerCase().replace(/\s+/g, "-") || "unknown";
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const renderShipments = (shipments, type) => {
    if (shipments.length === 0) {
      return (
        <div className="dashboard-empty">
          <PackageOpen size={35} />
          <h3>No {type} shipments yet</h3>
          <p>
            {type === "outgoing"
              ? "Your created shipments will appear here."
              : "Shipments addressed to you will appear here."}
          </p>
        </div>
      );
    }

    return (
      <div className="shipment-list">
        {shipments.map((shipment) => (
          <div className="shipment-card" key={shipment._id}>
            <div className="shipment-card-top">
              <div className="shipment-id">
                <Package size={18} />
                <span>{shipment.shipmentId}</span>
              </div>

              <span
                className={`shipment-status ${getStatusClass(shipment.status)}`}
              >
                {shipment.status}
              </span>
            </div>

            <div className="shipment-card-details">
              <div>
                <span className="detail-label">
                  {type === "outgoing" ? "Receiver" : "Sender"}
                </span>

                <strong>
                  {type === "outgoing"
                    ? shipment.receiver?.name
                    : shipment.sender?.name}
                </strong>

                <span>
                  {type === "outgoing"
                    ? shipment.receiver?.email
                    : shipment.sender?.email}
                </span>
              </div>

              <div>
                <span className="detail-label">Shipment Date</span>
                <strong>{formatDate(shipment.createdAt)}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const totalInTransit = [...outgoingShipments, ...incomingShipments].filter(
    (shipment) => shipment.status?.toLowerCase() === "in transit",
  ).length;

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        {/* Dashboard Header */}
        <div className="dashboard-header">
          <div>
            <span className="dashboard-greeting">Welcome back,</span>

            <h1>{user?.name || "User"}!</h1>

            <p>Manage and track all your shipments in one place.</p>
          </div>

          <div className="dashboard-header-actions">
            <button
              className="create-shipment-btn"
              onClick={() => navigate("/dashboard/shipments/new")}
            >
              <Plus size={19} />
              Create New Shipment
            </button>

            <button
              className="dashboard-logout-btn"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              <LogOut size={18} />
              {loggingOut ? "Logging Out..." : "Logout"}
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon outgoing-icon">
              <Package size={23} />
            </div>
            <div>
              <span>Outgoing Shipments</span>
              <h2>{loading ? "..." : outgoingShipments.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon incoming-icon">
              <PackageCheck size={23} />
            </div>
            <div>
              <span>Incoming Shipments</span>
              <h2>{loading ? "..." : incomingShipments.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon transit-icon">
              <Truck size={23} />
            </div>
            <div>
              <span>In Transit</span>
              <h2>{loading ? "..." : totalInTransit}</h2>
            </div>
          </div>
        </div>

        {/* Shipment Sections */}
        <div className="dashboard-section">
          <div className="section-header">
            <div>
              <h2>Outgoing Shipments</h2>
              <p>Shipments created by you</p>
            </div>

            <span className="shipment-count">
              {outgoingShipments.length} shipments
            </span>
          </div>

          {loading ? (
            <div className="dashboard-loading">
              <RefreshCw className="spin-icon" size={24} />
              Loading outgoing shipments...
            </div>
          ) : error ? null : (
            renderShipments(outgoingShipments, "outgoing")
          )}
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <div>
              <h2>Incoming Shipments</h2>
              <p>Shipments addressed to you</p>
            </div>

            <span className="shipment-count">
              {incomingShipments.length} shipments
            </span>
          </div>

          {loading ? (
            <div className="dashboard-loading">
              <RefreshCw className="spin-icon" size={24} />
              Loading incoming shipments...
            </div>
          ) : error ? null : (
            renderShipments(incomingShipments, "incoming")
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="dashboard-error">
            <p>{error}</p>

            <button onClick={fetchShipments}>
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
