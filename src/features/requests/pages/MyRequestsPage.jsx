// src/features/requests/pages/MyRequestsPage.jsx
import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../api/client.js";
import { useAuth } from "../../../context/AuthContext.jsx";
import Alert from "../../../components/Alert.jsx";

export default function MyRequestsPage() {
  const { token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const loadMyRequests = async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    setInfo("");
    try {
      const data = await apiFetch("/api/requests/my", { token });
      setRequests(data);
      if (data.length === 0) {
        setInfo("No has enviado solicitudes.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="page">
      <h2>Mis solicitudes</h2>

      <Alert type="error">{error}</Alert>
      <Alert type="info">{info}</Alert>

      {loading && <p>Cargando...</p>}

      <div className="list">
        {requests.map((req) => (
          <div className="card" key={req._id}>
            <h4>
              Solicitud a oferta {req.offer?._id?.slice(-6) || "N/D"}
            </h4>
            <p>
              <strong>Estado solicitud:</strong> {req.status}
            </p>
            <p>
              <strong>Mensaje:</strong> {req.message || "(sin mensaje)"}
            </p>
            {req.offer && (
              <>
                <p>
                  <strong>Oferta:</strong>
                </p>
                <ul>
                  {req.offer.items?.map((it, idx) => (
                    <li key={idx}>
                      {it.quantity} x ${it.denom}
                    </li>
                  ))}
                </ul>
                {req.offer.location && (
                  <p>
                    {req.offer.location.address || "Sin dirección"} -{" "}
                    {req.offer.location.comuna || "Sin comuna"}
                  </p>
                )}
              </>
            )}
            <p>
              <small>
                Enviada:{" "}
                {req.createdAt
                  ? new Date(req.createdAt).toLocaleString()
                  : ""}
              </small>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
