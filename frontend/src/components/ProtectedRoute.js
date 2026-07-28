import { Navigate } from "react-router-dom";

// Gates any route behind a valid login. A token only ever exists in
// localStorage after a successful POST /api/auth/login (see Login.js) —
// its absence means the person never logged in, or has logged out.
// Redirects straight back to the login page ("/") if there's no token,
// so /dashboard (and anything else wrapped in this) can no longer be
// reached by typing the URL directly without authenticating first.
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;