// src/App.jsx
import React from "react";
import { Routes, Route, Navigate, Link } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";

import LoginPage from "./features/auth/pages/LoginPage.jsx";
import RegisterPage from "./features/auth/pages/RegisterPage.jsx";

import OffersListPage from "./features/offers/pages/OffersListPage.jsx";
import MyOffersPage from "./features/offers/pages/MyOffersPage.jsx";
import MyRequestsPage from "./features/requests/pages/MyRequestsPage.jsx";
import CreateOfferPage from "./features/offers/pages/CreateOfferPage.jsx";

function ProtectedRoute({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function Layout({ children }) {
  const { token, user, logout } = useAuth();

  return (
    <>
      {/* ===== NAVBAR RESPONSIVE ===== */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container-fluid">
          <Link className="navbar-brand fw-bold" to="/">
            RecirculAPP
          </Link>

          {/* Botón hamburguesa */}
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNavbar"
            aria-controls="mainNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          {/* Contenido colapsable */}
          <div className="collapse navbar-collapse" id="mainNavbar">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              {token && (
                <>
                  <li className="nav-item">
                    <Link className="nav-link" to="/">
                      Ofertas cercanas
                    </Link>
                  </li>

                  <li className="nav-item">
                    <Link className="nav-link" to="/create-offer">
                      Crear oferta
                    </Link>
                  </li>

                  <li className="nav-item">
                    <Link className="nav-link" to="/my-offers">
                      Mis ofertas
                    </Link>
                  </li>

                  <li className="nav-item">
                    <Link className="nav-link" to="/my-requests">
                      Mis solicitudes
                    </Link>
                  </li>
                </>
              )}
            </ul>

            <div className="d-flex align-items-center gap-2">
              {token ? (
                <>
                  <span className="text-light small d-none d-lg-inline">
                    {user?.name} ({user?.email})
                  </span>
                  <button
                    className="btn btn-outline-light btn-sm"
                    onClick={logout}
                  >
                    Salir
                  </button>
                </>
              ) : (
                <>
                  <Link className="btn btn-outline-light btn-sm" to="/login">
                    Ingresar
                  </Link>
                  <Link className="btn btn-warning btn-sm" to="/register">
                    Registro
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* ===== CONTENIDO ===== */}
      <main className="container py-3">{children}</main>
    </>
  );
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <OffersListPage />
            </ProtectedRoute>
          }
        />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/create-offer"
          element={
            <ProtectedRoute>
              <CreateOfferPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-offers"
          element={
            <ProtectedRoute>
              <MyOffersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-requests"
          element={
            <ProtectedRoute>
              <MyRequestsPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
