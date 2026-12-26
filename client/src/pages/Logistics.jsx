import { Link, useNavigate } from "react-router-dom";
import {
  Package,
  UserRound,
  ArrowRight,
  ShieldCheck,
  Clock,
  Truck,
  ArrowLeft,
} from "lucide-react";

import Navbar from "../components/Navbar";

function Logistics() {
  const navigate = useNavigate();
  return (
    <div>
      <Navbar />

      <main className="shipping-page">
        <Link to="/" className="back-link">
          <ArrowLeft size={17} /> Back to Home
        </Link>

        <section className="shipping-heading">
          <span className="eyebrow">LOGISTICS & SHIPPING</span>

          <h1>
            How would you like
            <br />
            to <span>ship today?</span>
          </h1>

          <p>
            Choose how you want to proceed. Whether you're shipping as a guest
            or signing in to your account, we've got you covered.
          </p>
        </section>

        <section className="shipping-options">
          {/* Guest Shipping */}

          <div className="shipping-card guest-card">
            <div className="card-icon">
              <Package size={30} />
            </div>

            <span className="card-label">QUICK & EASY</span>

            <h2>Ship as Guest</h2>

            <p>
              No account? No problem. Start your shipment right away without
              creating an account.
            </p>

            <ul>
              <li>
                <ShieldCheck size={17} /> Simple shipping process
              </li>
              <li>
                <Clock size={17} /> Quick shipment booking
              </li>
              <li>
                <Truck size={17} /> Delivery to your destination
              </li>
            </ul>

            <button
              className="shipping-btn"
              onClick={() => navigate("/logistics/guest-shipping")}
            >
              Continue as Guest <ArrowRight size={18} />
            </button>
          </div>

          {/* Login Shipping */}

          <div className="shipping-card login-card">
            <div className="card-icon">
              <UserRound size={30} />
            </div>

            <span className="card-label">PERSONALIZED EXPERIENCE</span>

            <h2>Login to Ship</h2>

            <p>
              Already have an account? Sign in to access your shipping dashboard
              and manage deliveries.
            </p>

            <ul>
              <li>
                <Package size={17} /> Manage your shipments
              </li>
              <li>
                <Clock size={17} /> Track shipment history
              </li>
              <li>
                <ShieldCheck size={17} /> Save delivery addresses
              </li>
            </ul>

            <Link to="/login" className="shipping-btn">
              Login to Continue <ArrowRight size={18} />
            </Link>
          </div>
        </section>

        <p className="shipping-footer">
          <ShieldCheck size={17} />
          Your shipments are handled with care and security.
        </p>
      </main>
    </div>
  );
}

export default Logistics;
