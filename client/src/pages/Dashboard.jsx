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
  Edit,
  XCircle,
} from "lucide-react";

import { getUserShipments } from "../services/dashboardService";
import { cancelUserShipment } from "../services/shipmentService";
import { useAuth } from "../context/AuthContext";

import "../styles/Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [loggingOut, setLoggingOut] = useState(false);

  const [outgoingShipments, setOutgoingShipments] = useState([]);
  const [incomingShipments, setIncomingShipments] = useState([]);
  const shipmentStatuses = [
    "Shipment Created",
    "Pickup Scheduled",
    "Picked Up",
    "In Transit",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
  ];

  const [outgoingStatusFilter, setOutgoingStatusFilter] =
    useState("Shipment Created");

  const [incomingStatusFilter, setIncomingStatusFilter] =
    useState("Shipment Created");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingShipmentId, setCancellingShipmentId] = useState("");
  const [shipmentToCancel, setShipmentToCancel] = useState(null);
  const [cancellationReason, setCancellationReason] = useState("");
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
  const handleEditShipment = (shipment) => {
    navigate("/dashboard/shipments/new", {
      state: {
        editShipment: shipment,
      },
    });
  };
  // Navigate to Tracking page for the selected shipment
  const handleTrackShipment = (shipment) => {
    navigate(`/tracking?shipmentId=${encodeURIComponent(shipment.shipmentId)}`);
  };
  // Open the cancellation dialog
  const handleCancelShipment = (shipment) => {
    setCancellationReason("");
    setShipmentToCancel(shipment);
  };

  // Confirm cancellation
  const confirmCancelShipment = async () => {
    if (!shipmentToCancel) return;

    try {
      setCancellingShipmentId(shipmentToCancel.shipmentId);
      setError("");

      await cancelUserShipment(
        shipmentToCancel.shipmentId,
        cancellationReason.trim(),
      );

      setShipmentToCancel(null);

      await fetchShipments();
    } catch (error) {
      console.error("Shipment Cancellation Error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to cancel shipment. Please try again.",
      );
    } finally {
      setCancellingShipmentId("");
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
  const filterShipments = (shipments, selectedStatus) => {
    return shipments.filter((shipment) => shipment.status === selectedStatus);
  };

  const filteredOutgoingShipments = filterShipments(
    outgoingShipments,
    outgoingStatusFilter,
  );

  const filteredIncomingShipments = filterShipments(
    incomingShipments,
    incomingStatusFilter,
  );

  const getStatusCount = (shipments, status) => {
    return shipments.filter((shipment) => shipment.status === status).length;
  };
  const renderStatusFilters = (
    shipments,
    selectedStatus,
    setSelectedStatus,
  ) => {
    return (
      <div className="shipment-status-filters">
        {shipmentStatuses.map((status) => (
          <button
            key={status}
            type="button"
            className={`status-filter-tab ${
              selectedStatus === status ? "active" : ""
            }`}
            onClick={() => setSelectedStatus(status)}
          >
            <span>{status}</span>
            <span className="status-filter-count">
              {getStatusCount(shipments, status)}
            </span>
          </button>
        ))}
      </div>
    );
  };
  const normalizeEmail = (email) => email?.trim().toLowerCase() || "";

  const isAuthenticatedUserShipment = (shipment) => {
    return normalizeEmail(shipment.createdBy) === normalizeEmail(user?.email);
  };

  const isGuestShipmentForCurrentUser = (shipment) => {
    return (
      shipment.createdBy?.trim().toLowerCase() === "guest" &&
      normalizeEmail(shipment.sender?.email) === normalizeEmail(user?.email)
    );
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
        {shipments.map((shipment) => {
          const isFinalStatus = ["Delivered", "Cancelled"].includes(
            shipment.status,
          );
          return (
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

              {/* Shipment Actions */}
              <div className="shipment-card-actions">
                {/* Tracking is available for every shipment */}
                {!isFinalStatus && (
                  <button
                    type="button"
                    className="shipment-track-btn"
                    onClick={() => handleTrackShipment(shipment)}
                  >
                    <Truck size={16} />
                    Track Shipment
                  </button>
                )}
                {/* Authenticated user's own shipment */}
                {!isFinalStatus &&
                  type === "outgoing" &&
                  isAuthenticatedUserShipment(shipment) &&
                  ["Shipment Created", "Pickup Scheduled"].includes(
                    shipment.status,
                  ) && (
                    <>
                      <button
                        type="button"
                        className="shipment-edit-btn"
                        onClick={() => handleEditShipment(shipment)}
                      >
                        <Edit size={16} />
                        Edit
                      </button>

                      <button
                        type="button"
                        className="shipment-cancel-btn"
                        onClick={() => handleCancelShipment(shipment)}
                        disabled={cancellingShipmentId === shipment.shipmentId}
                      >
                        <XCircle size={16} />
                        {cancellingShipmentId === shipment.shipmentId
                          ? "Cancelling..."
                          : "Cancel Shipment"}
                      </button>
                    </>
                  )}
              </div>

              {/* Guest-created shipment belonging to the logged-in sender */}
              {!isFinalStatus &&
                type === "outgoing" &&
                isGuestShipmentForCurrentUser(shipment) && (
                  <p className="shipment-restriction-message">
                    This shipment was created as/by a Guest User. To edit or
                    cancel the shipment, contact{" "}
                    <a href="mailto:logistics.vinirji@gmail.com">
                      logistics.vinirji@gmail.com
                    </a>
                    .
                  </p>
                )}

              {/* Authenticated shipment that has progressed beyond editable stages */}
              {!isFinalStatus &&
                type === "outgoing" &&
                isAuthenticatedUserShipment(shipment) &&
                !["Shipment Created", "Pickup Scheduled"].includes(
                  shipment.status,
                ) && (
                  <p className="shipment-restriction-message">
                    To edit or cancel this shipment, contact{" "}
                    <a href="mailto:logistics.vinirji@gmail.com">
                      logistics.vinirji@gmail.com
                    </a>
                    .
                  </p>
                )}
              {isFinalStatus && (
                <p className="shipment-restriction-message">
                  Contact{" "}
                  <a href="mailto:logistics.vinirji@gmail.com">
                    logistics.vinirji@gmail.com
                  </a>{" "}
                  for any queries/grievances.
                </p>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const totalInTransit = [...outgoingShipments, ...incomingShipments].filter(
    (shipment) => shipment.status?.toLowerCase() === "in transit",
  ).length;
  const activeOutgoingCount = outgoingShipments.filter(
    (shipment) => !["Delivered", "Cancelled"].includes(shipment.status),
  ).length;
  const activeIncomingCount = incomingShipments.filter(
    (shipment) => !["Delivered", "Cancelled"].includes(shipment.status),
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
              <h2>{loading ? "..." : activeOutgoingCount}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon incoming-icon">
              <PackageCheck size={23} />
            </div>
            <div>
              <span>Incoming Shipments</span>
              <h2>{loading ? "..." : activeIncomingCount}</h2>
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
              {activeOutgoingCount} active shipments
            </span>
          </div>

          {loading ? (
            <div className="dashboard-loading">
              <RefreshCw className="spin-icon" size={24} />
              Loading outgoing shipments...
            </div>
          ) : error ? null : (
            <>
              {renderStatusFilters(
                outgoingShipments,
                outgoingStatusFilter,
                setOutgoingStatusFilter,
              )}

              {renderShipments(filteredOutgoingShipments, "outgoing")}
            </>
          )}
        </div>
        <div className="dashboard-section">
          <div className="section-header">
            <div>
              <h2>Incoming Shipments</h2>
              <p>Shipments addressed to you</p>
            </div>

            <span className="shipment-count">
              {activeIncomingCount} active shipments
            </span>
          </div>

          {loading ? (
            <div className="dashboard-loading">
              <RefreshCw className="spin-icon" size={24} />
              Loading incoming shipments...
            </div>
          ) : error ? null : (
            <>
              {renderStatusFilters(
                incomingShipments,
                incomingStatusFilter,
                setIncomingStatusFilter,
              )}

              {renderShipments(filteredIncomingShipments, "incoming")}
            </>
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
        {shipmentToCancel && (
          <div className="cancel-modal-overlay">
            <div className="cancel-modal">
              <h2>Cancel Shipment?</h2>

              <p>Are you sure you want to cancel this shipment?</p>

              <strong>{shipmentToCancel.shipmentId}</strong>
              <div className="cancel-reason-field">
                <label htmlFor="cancellationReason">
                  Reason for cancellation <span>*</span>
                </label>

                <textarea
                  id="cancellationReason"
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  placeholder="Please tell us why you want to cancel this shipment..."
                  maxLength={300}
                  rows={4}
                  required
                />

                <small>{cancellationReason.length}/300 characters</small>
              </div>
              <div className="cancel-modal-actions">
                <button
                  type="button"
                  onClick={() => setShipmentToCancel(null)}
                  disabled={Boolean(cancellingShipmentId)}
                >
                  Keep Shipment
                </button>

                <button
                  type="button"
                  onClick={confirmCancelShipment}
                  disabled={
                    Boolean(cancellingShipmentId) || !cancellationReason.trim()
                  }
                >
                  {cancellingShipmentId ? "Cancelling..." : "Cancel Shipment"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
