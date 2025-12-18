import React, { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../../../api/client.js";
import { useAuth } from "../../../context/AuthContext.jsx";
import OffersMap from "../components/OffersMap.jsx";

const RADIUS_KM = 0.2;

export default function OffersListPage() {
  const { token, user } = useAuth();

  const myId = useMemo(() => String(user?._id || user?.id || ""), [user]);

  const [offers, setOffers] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [loadingOffers, setLoadingOffers] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  // Persistente para evitar reenviar al recargar
  const [requestedOffers, setRequestedOffers] = useState(() => {
    const raw = localStorage.getItem("requestedOffers");
    return raw ? new Set(JSON.parse(raw)) : new Set();
  });

  const persistRequested = (setObj) => {
    localStorage.setItem("requestedOffers", JSON.stringify(Array.from(setObj)));
  };

  const getOfferUserId = (offer) => {
    if (!offer?.user) return "";
    return typeof offer.user === "string"
      ? offer.user
      : (offer.user._id || offer.user.id || "");
  };

  const getLocationAndLoad = () => {
    setError("");
    setInfo("");

    if (!navigator.geolocation) {
      setError("Tu navegador no soporta geolocalización.");
      return;
    }

    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        setLoadingLocation(false);
        await loadOffersNearby(latitude, longitude);
      },
      (err) => {
        setError("No se pudo obtener tu ubicación: " + err.message);
        setLoadingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const loadOffersNearby = async (lat, lng) => {
    setLoadingOffers(true);
    setError("");
    setInfo("");
    try {
      const query = `/api/offers/nearby?lat=${encodeURIComponent(
        lat
      )}&lng=${encodeURIComponent(lng)}&radiusKm=${RADIUS_KM}`;

      const data = await apiFetch(query, { token }); // token opcional
      setOffers(data);

      if (data.length === 0) {
        setInfo(
          `No hay ofertas activas dentro de ${Math.round(RADIUS_KM * 1000)} metros.`
        );
      } else {
        setInfo(
          `Mostrando ${data.length} oferta(s) dentro de ${Math.round(RADIUS_KM * 1000)} metros.`
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingOffers(false);
    }
  };

  useEffect(() => {
    getLocationAndLoad();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendRequest = async (offer) => {
    if (!token) {
      setError("Debes iniciar sesión para enviar solicitudes.");
      return;
    }

    const offerUserId = String(getOfferUserId(offer) || "");
    const isMine = offerUserId && myId && offerUserId === myId;
    if (isMine) {
      setError("No puedes solicitar tu propia oferta.");
      return;
    }

    if (requestedOffers.has(offer._id)) {
      setInfo("Ya enviaste una solicitud a esta oferta.");
      return;
    }

    const message = window.prompt("Escribe un mensaje para solicitar esta oferta:");
    if (message === null) return;

    setError("");
    setInfo("");

    try {
      await apiFetch(`/api/offers/${offer._id}/requests`, {
        method: "POST",
        token,
        body: { message },
      });

      const next = new Set(requestedOffers);
      next.add(offer._id);
      setRequestedOffers(next);
      persistRequested(next);

      setInfo("✅ Solicitud enviada.");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <h2>Ofertas cercanas (radio fijo 200m)</h2>

      <div className="card">
        <button
          type="button"
          onClick={getLocationAndLoad}
          disabled={loadingLocation}
        >
          {loadingLocation ? "Obteniendo ubicación..." : "Actualizar ubicación y ofertas"}
        </button>
      </div>

      {error && <p className="error">{error}</p>}
      {info && <p className="info">{info}</p>}
      {loadingOffers && <p>Cargando ofertas cercanas...</p>}

      {userLocation && offers.length > 0 && (
        <OffersMap offers={offers} userLocation={userLocation} radiusKm={RADIUS_KM} />
      )}

      <div className="list">
        {offers.map((offer) => {
          const offerUserId = String(getOfferUserId(offer) || "");
          const isMine = offerUserId && myId && offerUserId === myId;
          const wasRequested = requestedOffers.has(offer._id);

          return (
            <div
              className="card"
              key={offer._id}
              style={{ cursor: token && !isMine && !wasRequested ? "pointer" : "default" }}
              onClick={() => {
                if (!token) return;
                if (isMine) return;
                if (wasRequested) return;
                sendRequest(offer);
              }}
              title={
                !token
                  ? "Inicia sesión para solicitar"
                  : isMine
                  ? "Esta oferta es tuya"
                  : wasRequested
                  ? "Ya solicitada"
                  : "Click para solicitar"
              }
            >
              <h3>Oferta {offer._id.slice(-6)}</h3>

              <ul>
                {offer.items?.map((it, idx) => (
                  <li key={idx}>
                    {it.quantity} x ${it.denom}
                  </li>
                ))}
              </ul>

              {offer.location && (
                <p>
                  {offer.location.address || "Sin dirección"} -{" "}
                  {offer.location.comuna || "Sin comuna"}
                </p>
              )}

              {typeof offer.distanceKm === "number" && (
                <p>
                  <small>A aprox. {(offer.distanceKm * 1000).toFixed(0)} metros</small>
                </p>
              )}

              <p>
                <small>
                  Publicada: {offer.createdAt ? new Date(offer.createdAt).toLocaleString() : ""}
                </small>
              </p>

              {isMine && <p className="info">Esta oferta es tuya.</p>}

              {token && !isMine && (
                <button
                  type="button"
                  disabled={wasRequested}
                  onClick={(e) => {
                    e.stopPropagation();
                    sendRequest(offer);
                  }}
                >
                  {wasRequested ? "Solicitud enviada" : "Solicitar (con mensaje)"}
                </button>
              )}

              {!token && <p className="info">Inicia sesión para solicitar.</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
