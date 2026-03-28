import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginWithEmail, registerWithEmail } from "../services/authService";
import { useAuth } from "../context/useAuth";

export default function Login() {
  const navigate = useNavigate();
  const { authUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (authUser) {
      navigate("/problems");
    }
  }, [authUser, navigate]);

  const handleAuth = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegisterMode) {
        await registerWithEmail(email, password);
      } else {
        await loginWithEmail(email, password);
      }

      navigate("/problems");
    } catch (authError) {
      setError(authError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page center">
      <form className="card auth" onSubmit={handleAuth}>
        <h2>{isRegisterMode ? "Create Account" : "Login"}</h2>
        <p>Use your university email and password.</p>

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={6}
            required
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Please wait..." : isRegisterMode ? "Register" : "Login"}
        </button>

        <button
          className="btn ghost"
          type="button"
          onClick={() => setIsRegisterMode((prev) => !prev)}
        >
          {isRegisterMode ? "Already have an account? Login" : "No account? Register"}
        </button>
      </form>
    </div>
  );
}