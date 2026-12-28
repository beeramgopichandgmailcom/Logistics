import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Package, Search, LoaderCircle, AlertCircle } from "lucide-react";

import "../styles/Tracking.css";
import { getShipmentTracking } from "../services/shipmentService";
const trackingStages = [
  "Shipment Created",
  "Pickup Scheduled",
  "Picked Up",
  "In Transit",
  "Out for Delivery",
  "Delivered",
];

function Tracking() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [shipmentId, setShipmentId] = useState(
    searchParams.get("shipmentId") || "",
  );

  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const currentStatus = trackingData?.status;

  const currentStageIndex =
    currentStatus === "Cancelled"
      ? trackingStages.indexOf(
          [...(trackingData?.trackingHistory || [])]
            .reverse()
            .find((item) => item.status !== "Cancelled")?.status,
        )
      : trackingStages.indexOf(currentStatus);

  const progressPercentage =
    currentStageIndex >= 0
      ? (currentStageIndex / (trackingStages.length - 1)) * 100
      : 0;

  const getStageHistory = (stage) =>
    trackingData?.trackingHistory?.find((item) => item.status === stage);
  const fetchTracking = async (id) => {
    if (!id.trim()) {
      setError("Please enter a Shipment ID.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setTrackingData(null);

      const response = await getShipmentTracking(id.trim());

      setTrackingData(response.data);
    } catch (err) {
      console.error("Shipment tracking error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to retrieve shipment details. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Automatically track when Shipment ID is received from Navbar
  useEffect(() => {
    const id = searchParams.get("shipmentId");

    if (id) {
      setShipmentId(id);
      fetchTracking(id);
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedId = shipmentId.trim().toUpperCase();

    if (!trimmedId) {
      setError("Please enter a Shipment ID.");
      return;
    }

    setSearchParams({ shipmentId: trimmedId });
    fetchTracking(trimmedId);
  };

  return (
    <div className="tracking-page">
      <main className="tracking-main">
        <section className="tracking-hero">
          <div className="tracking-heading">
            <span className="tracking-eyebrow">
              <Package size={16} /> SHIPMENT TRACKING
            </span>

            <h1>
              Track Your <span>Shipment.</span>
            </h1>

            <p>
              Stay updated on your delivery journey. Enter your Shipment ID to
              view the latest status and tracking history.
            </p>
          </div>

          <form className="tracking-form" onSubmit={handleSubmit}>
            <div className="tracking-input-wrapper">
              <Search size={20} />

              <input
                type="text"
                placeholder="Enter your Shipment ID"
                value={shipmentId}
                onChange={(e) => setShipmentId(e.target.value)}
              />

              <button type="submit" disabled={loading}>
                {loading ? (
                  <LoaderCircle size={18} className="tracking-spinner" />
                ) : (
                  <>
                    Track Shipment <span>→</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {error && (
            <div className="tracking-error">
              <AlertCircle size={19} />
              <span>{error}</span>
            </div>
          )}
        </section>

        {loading && (
          <div className="tracking-loading">
            <LoaderCircle size={30} className="tracking-spinner" />
            <p>Retrieving shipment details...</p>
          </div>
        )}

        {trackingData && !loading && (
          <section className="tracking-results">
            <div className="tracking-result-header">
              <div>
                <span className="tracking-section-label">
                  TRACKING INFORMATION
                </span>
                <h2>Shipment Details</h2>
              </div>

              <span className="tracking-status-badge">
                {trackingData.status}
              </span>
            </div>

            <div className="tracking-summary">
              <div>
                <span>Shipment ID</span>
                <strong>{trackingData.shipmentId}</strong>
              </div>

              <div>
                <span>Current Status</span>
                <strong>{trackingData.status}</strong>
              </div>

              <div>
                <span>Last Updated</span>
                <strong>
                  {new Date(trackingData.updatedAt).toLocaleString()}
                </strong>
              </div>
            </div>

            <div className="tracking-history">
              <div className="tracking-history-heading">
                <h3>Shipment Journey</h3>
                <p>Follow your shipment through every delivery stage.</p>
              </div>

              {trackingData.status === "Cancelled" && (
                <div className="tracking-cancelled">
                  <strong>Shipment Cancelled</strong>
                  <p>
                    This shipment will not proceed through the remaining
                    delivery stages.
                  </p>
                </div>
              )}

              {/* Horizontal Progress Tracker */}
              <div className="tracking-progress">
                <div className="tracking-progress-stages">
                  <div className="tracking-progress-track">
                    <div
                      className="tracking-progress-track-filled"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>

                  {trackingStages.map((stage, index) => {
                    const completed = index <= currentStageIndex;
                    const current = index === currentStageIndex;

                    return (
                      <div
                        className={`tracking-progress-stage ${
                          completed ? "completed" : ""
                        } ${current ? "current" : ""}`}
                        key={stage}
                      >
                        <div className="tracking-progress-stage-dot">
                          {completed ? "✓" : index + 1}
                        </div>

                        <span>{stage}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Detailed Vertical Timeline */}
              <div className="tracking-timeline-section">
                <h3>Tracking History</h3>

                <div className="tracking-timeline">
                  {trackingStages.map((stage, index) => {
                    const historyItem = getStageHistory(stage);
                    const completed = index <= currentStageIndex;
                    const current = index === currentStageIndex;
                    const lineCompleted = index < currentStageIndex;

                    return (
                      <div
                        className={`timeline-item ${
                          completed ? "completed" : ""
                        } ${current ? "current" : ""}`}
                        key={stage}
                      >
                        <div className="timeline-indicator">
                          <span className="timeline-dot">
                            {completed ? "✓" : ""}
                          </span>

                          {index !== trackingStages.length - 1 && (
                            <span
                              className={`timeline-line ${
                                lineCompleted ? "line-completed" : ""
                              }`}
                            />
                          )}
                        </div>

                        <div className="timeline-content">
                          <div className="timeline-title-row">
                            <h4>{stage}</h4>

                            {current && trackingData.status !== "Cancelled" && (
                              <span className="stage-current-label">
                                Current Stage
                              </span>
                            )}

                            {completed && !current && (
                              <span className="stage-completed-label">
                                Completed
                              </span>
                            )}

                            {!completed && (
                              <span className="stage-upcoming-label">
                                Upcoming
                              </span>
                            )}
                          </div>

                          {historyItem ? (
                            <>
                              <p>{historyItem.description}</p>
                              <span>
                                {new Date(
                                  historyItem.updatedAt,
                                ).toLocaleString()}
                              </span>
                            </>
                          ) : (
                            <p className="stage-pending-text">
                              Awaiting shipment update.
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {trackingData.status === "Cancelled" && (
                  <div className="timeline-cancelled-entry">
                    <span className="cancelled-dot">×</span>
                    <div>
                      <h4>Cancelled</h4>
                      <p>
                        {getStageHistory("Cancelled")?.description ||
                          "Shipment has been cancelled."}
                      </p>
                      {getStageHistory("Cancelled")?.updatedAt && (
                        <span>
                          {new Date(
                            getStageHistory("Cancelled").updatedAt,
                          ).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default Tracking;
