import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [user, setUser] = useState("");
  const [pwd, setPwd] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const errRef = useRef();

const handleLogin = async (e) => {
  e.preventDefault();
 
  setErrMsg("");

  try {
    const response = await fetch("http://localhost:3500/auth", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },

      // IMPORTANT
      credentials: "include",

      body: JSON.stringify({
        username: user,
        password: pwd,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return setErrMsg(data.message);
    }

    // store access token in context
    login(data.accessToken);

    navigate("/");
  } catch (error) {
    setErrMsg("Login failed");
  }
};

  return (
    <section className="auth-container">
      <div className="signin-card">
        <h1 className="signin-header">Sign In</h1>

        {/* Error message */}
        {errMsg && (
          <p ref={errRef} className="errmsg" aria-live="assertive">
            {errMsg}
          </p>
        )}

        <form onSubmit={handleLogin}>
          {/* Username */}
          <div className="input-group">
            <label htmlFor="username">Username</label>
            <div className="input-icon">
              <input
                type="text"
                id="username"
                value={user}
                onChange={(e) => setUser(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <div className="input-icon">
              <input
                type={showPwd ? "text" : "password"}
                id="password"
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
                required
              />
              {showPwd ? (
                <p
                  className="icon-right"
                  onClick={() => setShowPwd(false)}>
                </p>
              ) : (
                <p
                  className="icon-right"
                  onClick={() => setShowPwd(true)}>
                </p>
              )}
            </div>
          </div>

          <button type="submit" className="signin-btn">
            Sign In
          </button>
        </form>

        <p className="signin-link">
          New user? <Link to="/signup">Create Account</Link>
        </p>
      </div>
    </section>
  );
}