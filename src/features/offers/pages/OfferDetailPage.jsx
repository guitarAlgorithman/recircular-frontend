// src/features/offers/pages/OfferDetailPage.jsx
import React from "react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "../../../api/client.js";
import { useAuth } from "../../../context/AuthContext.jsx";

export default function OfferDetailPage() {
  const { id } = useParams();
  const { token } = useAuth();
  const [offer, setOffer] = useState(null);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const loadOfferAndRequests = async () => {
    setLoading(true);
    setError("");
    setInfo("");
    try {
      const myOffers = await apiFetch("/api/offers/my", { token });
      const found = myOffers.find((o) => o._id === id);
      if (!found) {
        setError("No se encontró la oferta o no es tuya.");
        setLoading(false);
        return;
      }
      setOffer(found);

      const reqs = await apiFetch(`/api/offers/${id}/requests`, { token });
      setRequests(reqs);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOfferAndRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleAccept = async (requestId) => {
    setError("");
    setInfo("");
    try {
      await apiFetch(`/api/offers/${id}/requests/${requestId}/accept`, {
        method: "POST",
        token,
      });
      setInfo("Solicitud aceptada. Se envió correo al solicitante.");
      await loadOfferAndRequests();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <h2>Detalle de oferta</h2>
      {loading && <p>Cargando...</p>}
      {error && <p className="error">{error}</p>}
      {info && <p className="info">{info}</p>}

      {offer && (
        <div className="card">
          <h3>
            Oferta {offer._id.slice(-6)} - Estado: {offer.status}
          </h3>
          <ul>
            {offer.items?.map((it, idx) => (
              <li key={idx}>
                {it.quantity} x ${it.denom}
              </li>
            ))}
          </ul>
          {offer.location && (
            <p>
              {offer.location.address} - {offer.location.comuna}
            </p>
          )}

          {/* Mostrar a quién está asignada */}
          {offer.status === "asignada" &&
            offer.acceptedRequest &&
            offer.acceptedRequest.user && (
              <p>
                <strong>Asignada a:</strong>{" "}
                {offer.acceptedRequest.user.name} (
                {offer.acceptedRequest.user.email})
              </p>
            )}

          <p>
            <small>
              Creada:{" "}
              {offer.createdAt
                ? new Date(offer.createdAt).toLocaleString()
                : ""}{" "}
              | Actualizada:{" "}
              {offer.updatedAt
                ? new Date(offer.updatedAt).toLocaleString()
                : ""}
            </small>
          </p>
        </div>
      )}

      <h3>Solicitudes a esta oferta</h3>
      <div className="list">
        {requests.length === 0 && !loading && <p>No hay solicitudes aún.</p>}
        {requests.map((req) => (
          <div className="card" key={req._id}>
            <p>
              <strong>De:</strong> {req.user?.name} ({req.user?.email})
            </p>
            {req.message && (
              <p>
                <strong>Mensaje:</strong> {req.message}
              </p>
            )}
            <p>
              <strong>Estado:</strong> {req.status}</p>
            <p>
              <small>
                Creada:{" "}
                {req.createdAt
                  ? new Date(req.createdAt).toLocaleString()
                  : ""}
              </small>
            </p>

            {/* Solo permitir aceptar si la oferta está activa y la solicitud pendiente */}
            {offer &&
              offer.status === "activa" &&
              req.status === "pendiente" && (
                <button onClick={() => handleAccept(req._id)}>
                  Aceptar esta solicitud
                </button>
              )}
          </div>
        ))}
      </div>
    </div>
  );
}
