import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Package, ArrowLeft } from "lucide-react";
import GoogleAuthButton from "../components/GoogleAuthButton";

import { useAuth } from "../context/AuthContext";
import "../styles/Auth.css";

function Register() {
  const navigate = useNavigate();
  const { register, googleLogin } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      navigate("/dashboard", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to create your account.",
      );
    } finally {
      setLoading(false);
    }
  };
  const handleGoogleSuccess = async (credentialResponse) => {
    setError("");
    setLoading(true);

    try {
      const credential = credentialResponse.credential;

      if (!credential) {
        throw new Error("Google did not return a valid credential");
      }

      await googleLogin(credential);

      navigate("/dashboard", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Google Sign-In failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="auth-page">
      <Link to="/" className="auth-back-home">
        <ArrowLeft size={17} />
        Back to Home
      </Link>

      <div className="auth-container">
        <div className="auth-brand-panel">
          <Link to="/" className="auth-brand">
            <Package size={27} />
            <span>
              LOGISTICS<span>.</span>
            </span>
          </Link>

          <div className="auth-brand-content">
            <span className="auth-eyebrow">JOIN LOGISTICS</span>

            <h1>
              Start shipping
              <br />
              smarter.
            </h1>

            <p>
              Create your account to manage deliveries, access shipment
              information and enjoy a seamless shipping experience.
            </p>
          </div>

          <div className="auth-brand-footer">
            Reliable shipping. Simplified.
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-wrapper">
            <h2>Create Account</h2>

            <p className="auth-subtitle">
              Join Logistics and simplify your shipping.
            </p>

            <div className="google-login-wrapper">
              <GoogleAuthButton
                onSuccess={handleGoogleSuccess}
                onError={() => setError("Google Sign-In failed")}
                text="signup_with"
              />
            </div>

            <div className="auth-divider">
              <span>OR REGISTER WITH EMAIL</span>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="name">Full Name</label>

                <input
                  type="text"
                  id="name"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  minLength={2}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="email">Email Address</label>

                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="password">Password</label>

                <div className="auth-password-input">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="confirmPassword">Confirm Password</label>

                <div className="auth-password-input">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirmPassword"
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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

              {error && <div className="auth-error">{error}</div>}

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            <p className="auth-switch">
              Already have an account?
              <Link to="/login"> Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
