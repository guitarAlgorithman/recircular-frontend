import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../api/client.js";
import { useAuth } from "../../../context/AuthContext.jsx";
import Alert from "../../../components/Alert.jsx";

export default function MyOffersPage() {
  const { token } = useAuth();

  const [offers, setOffers] = useState([]);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const loadMyOffers = async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    setInfo("");
    try {
      const data = await apiFetch("/api/offers/my", { token });
      setOffers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyOffers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const loadRequestsForOffer = async (offer) => {
    setSelectedOffer(offer);
    setRequests([]);
    setError("");
    setInfo("");
    try {
      const data = await apiFetch(`/api/offers/${offer._id}/requests`, {
        token,
      });
      setRequests(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancelOffer = async (offer) => {
    if (!window.confirm("¿Seguro que quieres cancelar esta oferta?")) return;

    setError("");
    setInfo("");
    try {
      await apiFetch(`/api/offers/${offer._id}/cancel`, {
        method: "PATCH",
        token,
      });

      setInfo("Oferta cancelada.");
      setSelectedOffer(null);
      setRequests([]);
      await loadMyOffers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAcceptRequest = async (offer, request) => {
    if (!window.confirm("¿Aceptar esta solicitud y asignar la oferta?")) return;

    setError("");
    setInfo("");
    try {
      await apiFetch(
        `/api/offers/${offer._id}/requests/${request._id}/accept`,
        {
          method: "POST",
          token,
        }
      );

      setInfo("Solicitud aceptada. Se envió correo al solicitante.");

      // 🔄 Recargar ofertas y mantener selección coherente
      const updatedOffers = await apiFetch("/api/offers/my", { token });
      setOffers(updatedOffers);

      const updatedOffer = updatedOffers.find(
        (o) => o._id === offer._id
      );

      if (updatedOffer) {
        setSelectedOffer(updatedOffer);
        const updatedRequests = await apiFetch(
          `/api/offers/${updatedOffer._id}/requests`,
          { token }
        );
        setRequests(updatedRequests);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <h2>Mis ofertas</h2>

      <Alert type="error">{error}</Alert>
      <Alert type="info">{info}</Alert>

      {loading && <p>Cargando...</p>}

      <div className="list two-columns">
        {/* ================== COLUMNA IZQUIERDA ================== */}
        <div>
          <h3>Ofertas</h3>

          {offers.length === 0 && !loading && <p>No tienes ofertas.</p>}

          {offers.map((offer) => (
            <div className="card" key={offer._id}>
              <h4>
                Oferta {offer._id.slice(-6)}{" "}
                <small>({offer.status})</small>
              </h4>

              <ul>
                {offer.items?.map((it, idx) => (
                  <li key={idx}>
                    {it.quantity} x ${it.denom}
                  </li>
                ))}
              </ul>

              {offer.location && (
                <p>
                  {offer.location.address || "Sin dirección"} –{" "}
                  {offer.location.comuna || "Sin comuna"}
                </p>
              )}

              {offer.acceptedRequest && offer.acceptedRequest.user && (
                <p>
                  <strong>Asignada a:</strong>{" "}
                  {offer.acceptedRequest.user.name} (
                  {offer.acceptedRequest.user.email})
                </p>
              )}

              <p>
                <small>
                  Publicada:{" "}
                  {offer.createdAt
                    ? new Date(offer.createdAt).toLocaleString()
                    : ""}
                </small>
              </p>

              <div className="actions">
                <button
                  type="button"
                  onClick={() => loadRequestsForOffer(offer)}
                >
                  Ver solicitudes
                </button>

                {offer.status === "activa" && (
                  <button
                    type="button"
                    onClick={() => handleCancelOffer(offer)}
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* ================== COLUMNA DERECHA ================== */}
        <div>
          <h3>Solicitudes</h3>

          {!selectedOffer && (
            <p>Selecciona una oferta para ver sus solicitudes.</p>
          )}

          {selectedOffer && (
            <>
              <p>
                Oferta seleccionada:{" "}
                <strong>{selectedOffer._id.slice(-6)}</strong>
              </p>

              {requests.length === 0 && <p>Sin solicitudes.</p>}

              {requests.map((req) => (
                <div className="card" key={req._id}>
                  <p>
                    <strong>De:</strong>{" "}
                    {req.user?.email
                      ? `${req.user.name} (${req.user.email})`
                      : req.user?.name || "Solicitante anónimo"}
                  </p>

                  <p>
                    <strong>Mensaje:</strong>{" "}
                    {req.message || "(sin mensaje)"}
                  </p>

                  <p>
                    <strong>Estado:</strong> {req.status}
                  </p>

                  <p>
                    <small>
                      Enviada:{" "}
                      {req.createdAt
                        ? new Date(req.createdAt).toLocaleString()
                        : ""}
                    </small>
                  </p>

                  {selectedOffer.status === "activa" &&
                    req.status === "pendiente" && (
                      <button
                        type="button"
                        onClick={() =>
                          handleAcceptRequest(selectedOffer, req)
                        }
                      >
                        Aceptar esta solicitud
                      </button>
                    )}
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
