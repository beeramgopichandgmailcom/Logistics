
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Package, ArrowLeft, Eye, EyeOff } from "lucide-react";

import authService from "../services/authService";
import "../styles/Auth.css";

function ResetPassword() {
  const navigate = useNavigate();
  const { token } = useParams();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!token) {
      setError("Invalid password reset link.");
      return;
    }

    if (password.length < 8 || password.length > 72) {
      setError("Password must contain between 8 and 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await authService.resetPassword(token, password);

      setSuccess(
        response.message || "Your password has been reset successfully."
      );

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1800);

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to reset password. Your link may have expired."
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
            <span className="auth-eyebrow">SECURE YOUR ACCOUNT</span>

            <h1>
              A fresh start.
              <br />
              A stronger password.
            </h1>

            <p>
              Create a new password to secure your
              Logistics account and continue managing
              your shipments.
            </p>
          </div>

          <div className="auth-brand-footer">
            Reliable shipping. Simplified.
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-wrapper">
            <h2>Reset Password</h2>

            <p className="auth-subtitle">
              Enter your new password below.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="password">New Password</label>

                <div className="auth-password-input">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    maxLength={72}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="confirmPassword">Confirm New Password</label>

                <div className="auth-password-input">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirmPassword"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    minLength={8}
                    maxLength={72}
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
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
                disabled={loading || Boolean(success)}
              >
                {loading ? "Resetting..." : "Reset Password"}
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

export default ResetPassword;
