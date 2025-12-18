import { Link } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext.jsx";

export default function MainLayout({ children }) {
  const { user, logout } = useAuth();

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="app-header-left">
          <Link to="/">Inicio</Link>
          {!user && <Link to="/login">Login</Link>}
        </div>

        {user && (
          <div>
            <span className="app-header-user">Hola, {user.name}</span>
            <button
              className="btn"
              style={{ marginLeft: 12, paddingInline: 14, background: "#e5e7eb" }}
              onClick={logout}
            >
              Salir
            </button>
          </div>
        )}
      </header>

      <main className="app-main">{children}</main>
    </div>
  );
}
