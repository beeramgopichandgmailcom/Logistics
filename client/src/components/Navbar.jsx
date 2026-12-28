import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Package, Menu, X, Search, Truck } from "lucide-react";

import "../index.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [shipmentId, setShipmentId] = useState("");
  const navigate = useNavigate();
  const closeMenu = () => setMenuOpen(false);

  const toggleTracking = () => {
    setTrackingOpen((prev) => !prev);
    setMenuOpen(false);
  };

  const handleTrackShipment = () => {
    const trimmedShipmentId = shipmentId.trim();

    if (!trimmedShipmentId) return;

    navigate(`/tracking?shipmentId=${encodeURIComponent(trimmedShipmentId)}`);

    setTrackingOpen(false);
    setShipmentId("");
  };

  return (
    <header className="navbar-wrapper">
      <div className="navbar">
        <Link to="/" className="brand" onClick={closeMenu}>
          <div className="brand-icon">
            <Package size={25} />
          </div>
          <span>
            LOGISTICS<span className="brand-dot">.</span>
          </span>
        </Link>

        <nav className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}>
          <NavLink to="/" onClick={closeMenu}>
            Home
          </NavLink>
          <a href="/#services" onClick={closeMenu}>
            Services
          </a>
          <NavLink to="/logistics" onClick={closeMenu}>
            Logistics
          </NavLink>
          <a href="/#about" onClick={closeMenu}>
            About Us
          </a>
          <a href="/#contact" onClick={closeMenu}>
            Contact
          </a>

          <button
            type="button"
            className={`nav-tracking ${trackingOpen ? "active" : ""}`}
            onClick={toggleTracking}
          >
            <Truck size={17} />
            Tracking
          </button>
        </nav>

        <Link to="/logistics" className="nav-cta" onClick={closeMenu}>
          Ship Now <span>↗</span>
        </Link>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      {trackingOpen && (
        <div className="tracking-search-panel">
          <div className="tracking-search-content">
            <div className="tracking-search-heading">
              <div className="tracking-search-icon">
                <Search size={22} />
              </div>

              <div>
                <h3>Track Your Shipment</h3>
                <p>Enter your Shipment ID to check your shipment status.</p>
              </div>
            </div>

            <div className="tracking-search-input">
              <input
                type="text"
                placeholder="Enter your Shipment ID (e.g. LOG-20261224-XXXXX)"
                value={shipmentId}
                onChange={(e) => setShipmentId(e.target.value.toUpperCase())}
              />

              <button
                type="button"
                disabled={!shipmentId.trim()}
                onClick={handleTrackShipment}
              >
                Track Shipment <span>→</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
