import { Link } from "react-router-dom";
import {
  ArrowRight,
  Package,
  Truck,
  Globe,
  ShieldCheck,
  MapPin,
  Clock,
} from "lucide-react";

import Navbar from "../components/Navbar";

function Home() {
  return (
    <div>
      <Navbar />

      <main>
        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">
              <span className="status-dot"></span>
              SHIPPING MADE SIMPLE
            </span>

            <h1>
              Moving Your World,
              <br />
              <span>One Delivery</span>
              <br />
              At A Time.
            </h1>

            <p>
              Reliable shipping solutions designed to move your packages across
              cities and borders. Fast, secure and always connected.
            </p>

            <div className="hero-actions">
              <Link to="/logistics" className="primary-btn">
                Start Shipping <ArrowRight size={18} />
              </Link>

              <a href="#services" className="secondary-btn">
                Explore Services
              </a>
            </div>

            <div className="hero-stats">
              <div>
                <h3>24/7</h3>
                <span>Shipment Support</span>
              </div>
              <div>
                <h3>Global</h3>
                <span>Delivery Network</span>
              </div>
              <div>
                <h3>Secure</h3>
                <span>Package Handling</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-card">
              <div className="visual-top">
                <span>DELIVERY NETWORK</span>
                <Globe size={20} />
              </div>

              <div className="delivery-icon">
                <Truck size={100} strokeWidth={1.1} />
              </div>

              <div className="delivery-info">
                <div className="info-icon">
                  <Package size={20} />
                </div>
                <div>
                  <strong>Your shipment, our priority.</strong>
                  <p>From pickup to doorstep.</p>
                </div>
              </div>

              <div className="floating-tag">
                <ShieldCheck size={18} />
                Safe & Reliable
              </div>
            </div>
          </div>
        </section>

        <section className="services-section" id="services">
          <div className="section-heading">
            <span className="eyebrow">WHAT WE OFFER</span>
            <h2>Everything you need to move.</h2>
            <p>Shipping solutions for individuals and businesses.</p>
          </div>

          <div className="service-grid">
            <div className="service-card">
              <Package size={30} />
              <h3>Parcel Shipping</h3>
              <p>Send packages securely to your desired destination.</p>
              <Link to="/logistics">
                Explore <ArrowRight size={15} />
              </Link>
            </div>

            <div className="service-card">
              <Truck size={30} />
              <h3>Freight Shipping</h3>
              <p>Efficient transportation for large and heavy shipments.</p>
              <Link to="/logistics">
                Explore <ArrowRight size={15} />
              </Link>
            </div>

            <div className="service-card">
              <Globe size={30} />
              <h3>International Shipping</h3>
              <p>Connect destinations with cross-border delivery solutions.</p>
              <Link to="/logistics">
                Explore <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>

        <section className="cta-section" id="about">
          <h2>Ready to send something?</h2>
          <p>Let us take care of your delivery.</p>
          <Link to="/logistics" className="primary-btn">
            Ship With Us <ArrowRight size={18} />
          </Link>
        </section>

        <footer id="contact">
          <div className="brand">
            <Package size={22} />
            LOGISTICS<span className="brand-dot">.</span>
          </div>
          <p>© 2026 Logistics. All rights reserved.</p>
        </footer>
      </main>
    </div>
  );
}

export default Home;
