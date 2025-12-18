import React, { useState } from "react";
import { useAuth } from "../../../context/AuthContext.jsx";
import { useNavigate, Link } from "react-router-dom";
import Alert from "../../../components/Alert.jsx";

export default function RegisterPage() {
  const { register, loading, error } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(name, email, password);
      alert("Registro exitoso. Revisa tu correo para activar la cuenta.");
      navigate("/login");
    } catch {
      // error ya está en el contexto
    }
  };

  return (
    <div className="auth-page">
      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-12 col-sm-10 col-md-7 col-lg-5 col-xl-4">
            <h2 className="mb-3 text-center">Registro</h2>

            <Alert type="error">{error}</Alert>

            <div className="card shadow-sm">
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Nombre</label>
                    <input
                      className="form-control"
                      type="text"
                      value={name}
                      autoComplete="name"
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input
                      className="form-control"
                      type="email"
                      value={email}
                      autoComplete="email"
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Contraseña</label>
                    <input
                      className="form-control"
                      type="password"
                      value={password}
                      autoComplete="new-password"
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>

                  <button
                    className="btn btn-primary w-100"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? "Registrando..." : "Registrarse"}
                  </button>
                </form>
              </div>
            </div>

            <p className="mt-3 text-center">
              ¿Ya tienes cuenta? <Link to="/login">Ingresar</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
