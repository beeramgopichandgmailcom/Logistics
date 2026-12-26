
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Package, ArrowLeft } from "lucide-react";
import GoogleAuthButton from "../components/GoogleAuthButton";

import { useAuth } from "../context/AuthContext";
import "../styles/Auth.css";

function Login() {
  const navigate = useNavigate();
  const { login,googleLogin } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login(formData);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to login. Please try again."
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
      "Google Sign-In failed. Please try again."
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
            <span>LOGISTICS<span>.</span></span>
          </Link>

          <div className="auth-brand-content">
            <span className="auth-eyebrow">SHIPPING MADE SIMPLE</span>

            <h1>
              Your shipments.
              <br />
              Your control.
            </h1>

            <p>
              Manage shipments, track deliveries and
              experience seamless international logistics
              with one account.
            </p>
          </div>

          <div className="auth-brand-footer">
            Reliable shipping. Simplified.
          </div>
        </div>

        <div className="auth-form-panel">

          <div className="auth-form-wrapper">

            <h2>Welcome Back</h2>

            <p className="auth-subtitle">
              Sign in to continue to your Logistics account.
            </p>

            <div className="google-login-wrapper">
              <GoogleAuthButton
                onSuccess={handleGoogleSuccess}
                onError={() => setError("Google Sign-In failed")}
                text="continue_with"
            />
            </div>

            <div className="auth-divider">
              <span>OR CONTINUE WITH EMAIL</span>
            </div>

            <form onSubmit={handleSubmit}>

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

                <div className="auth-password-label">
                  <label htmlFor="password">Password</label>

                  <Link to="/forgot-password">
                    Forgot Password?
                  </Link>
                </div>

                <div className="auth-password-input">

                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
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

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading ? "Signing In..." : "Login to Your Account"}
              </button>

            </form>

            <p className="auth-switch">
              Don't have an account?
              <Link to="/register"> Create Account</Link>
            </p>

          </div>

        </div>

      </div>
    </div>
  );
}

export default Login;
