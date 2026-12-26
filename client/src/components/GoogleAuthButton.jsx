import { GoogleLogin } from "@react-oauth/google";

function GoogleAuthButton({ onSuccess, onError, text = "continue_with" }) {
  return (
    <div className="google-login-wrapper">
      <GoogleLogin
        onSuccess={onSuccess}
        onError={onError}
        theme="outline"
        shape="rectangular"
        size="large"
        text={text}
        width="350"
      />
    </div>
  );
}

export default GoogleAuthButton;
