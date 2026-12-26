
import { useState } from "react";
import { Link } from "react-router-dom";
import { Package, ArrowLeft, Mail } from "lucide-react";

import authService from "../services/authService";
import "../styles/Auth.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await authService.forgotPassword(email.trim());

      setSuccess(
        response.message ||
        "If an account exists with this email, a password reset link has been sent."
      );
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to process your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Link to="/login" className="auth-back-home">
        <ArrowLeft size={17} />
        Back to Login
      </Link>

      <div className="auth-container">
        <div className="auth-brand-panel">
          <Link to="/" className="auth-brand">
            <Package size={27} />
            <span>LOGISTICS<span>.</span></span>
          </Link>

          <div className="auth-brand-content">
            <span className="auth-eyebrow">ACCOUNT RECOVERY</span>

            <h1>
              Let's get you
              <br />
              back on track.
            </h1>

            <p>
              Forgot your password? Don't worry.
              Enter your registered email address
              and we'll send you a secure password
              reset link.
            </p>
          </div>

          <div className="auth-brand-footer">
            Reliable shipping. Simplified.
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-wrapper">
            <h2>Forgot Password?</h2>

            <p className="auth-subtitle">
              Enter your registered email address to receive
              a password reset link.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="email">Email Address</label>

                <input
                  type="email"
                  id="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {error && (
                <div className="auth-error">
                  {error}
                </div>
              )}

              {success && (
                <div className="auth-success">
                  {success}
                </div>
              )}

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>

            <p className="auth-switch">
              Remember your password?
              <Link to="/login"> Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
