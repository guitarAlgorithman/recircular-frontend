import React, { useState } from "react";
import { useAuth } from "../../../context/AuthContext.jsx";
import { apiFetch } from "../../../api/client.js";

export default function OfferForm({ onCreated }) {
  const { token } = useAuth();

  const [items, setItems] = useState([{ denom: 1000, quantity: 1 }]);
  const [location, setLocation] = useState({
    address: "",
    comuna: "",
    lat: "",
    lng: "",
  });
  const [loading, setLoading] = useState(false);
  const [locLoading, setLocLoading] = useState(false);
  const [error, setError] = useState("");
  const [locError, setLocError] = useState("");
  const [success, setSuccess] = useState("");

  const updateItem = (index, field, value) => {
    setItems((prev) =>
      prev.map((it, i) =>
        i === index ? { ...it, [field]: Number(value) } : it
      )
    );
  };

  const addItem = () => {
    setItems((prev) => [...prev, { denom: 1000, quantity: 1 }]);
  };

  const removeItem = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleLocationChange = (e) => {
    const { name, value } = e.target;
    setLocation((prev) => ({ ...prev, [name]: value }));
  };

  const handleUseMyLocation = () => {
    setLocError("");
    if (!navigator.geolocation) {
      setLocError("Tu navegador no soporta geolocalización.");
      return;
    }
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocation((prev) => ({
          ...prev,
          lat: latitude,
          lng: longitude,
        }));
        setLocLoading(false);
      },
      (err) => {
        setLocError("No se pudo obtener tu ubicación: " + err.message);
        setLocLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const cleanItems = items.filter(
      (i) => i.denom && i.quantity && i.quantity > 0
    );
    if (cleanItems.length === 0) {
      setError("Debes agregar al menos una denominación válida.");
      return;
    }

    if (!token) {
      setError("Debes iniciar sesión para crear ofertas.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        items: cleanItems,
        location: {
          address: location.address || undefined,
          comuna: location.comuna || undefined,
          lat:
            location.lat !== "" && location.lat !== undefined
              ? Number(location.lat)
              : undefined,
          lng:
            location.lng !== "" && location.lng !== undefined
              ? Number(location.lng)
              : undefined,
        },
      };

      const newOffer = await apiFetch("/api/offers", {
        method: "POST",
        body: payload,
        token,
      });

      setSuccess("Oferta ingresada correctamente.");
      setItems([{ denom: 1000, quantity: 1 }]);
      setLocation({ address: "", comuna: "", lat: "", lng: "" });

      if (onCreated) onCreated(newOffer);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3>Ingresar nueva oferta</h3>
      {error && <p className="error">{error}</p>}
      {locError && <p className="error">{locError}</p>}
      {success && <p className="info">{success}</p>}

      <form onSubmit={handleSubmit} className="form">
        <h4>Denominaciones solicitadas</h4>
        {items.map((item, idx) => (
          <div className="inline-row" key={idx}>
            <label>
              Denominación
              <input
                type="number"
                min={1}
                step={1}
                value={item.denom}
                onChange={(e) => updateItem(idx, "denom", e.target.value)}
              />
            </label>
            <label>
              Cantidad
              <input
                type="number"
                min={1}
                step={1}
                value={item.quantity}
                onChange={(e) => updateItem(idx, "quantity", e.target.value)}
              />
            </label>
            {items.length > 1 && (
              <button
                type="button"
                className="secondary"
                onClick={() => removeItem(idx)}
              >
                X
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          className="secondary"
          onClick={addItem}
          style={{ marginBottom: "0.5rem" }}
        >
          + Agregar denominación
        </button>

        <h4>Ubicación</h4>
        <label>
          Dirección (opcional)
          <input
            name="address"
            value={location.address}
            onChange={handleLocationChange}
          />
        </label>
        <label>
          Comuna (opcional)
          <input
            name="comuna"
            value={location.comuna}
            onChange={handleLocationChange}
          />
        </label>

        <div className="inline-row">
          <label>
            Lat
            <input
              name="lat"
              type="number"
              step="0.000001"
              value={location.lat}
              onChange={handleLocationChange}
              readOnly
            />
          </label>
          <label>
            Lng
            <input
              name="lng"
              type="number"
              step="0.000001"
              value={location.lng}
              onChange={handleLocationChange}
              readOnly
            />
          </label>
          <button
            type="button"
            className="secondary"
            onClick={handleUseMyLocation}
            disabled={locLoading}
          >
            {locLoading ? "Obteniendo..." : "Usar mi ubicación"}
          </button>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Guardando..." : "Publicar oferta"}
        </button>
      </form>
    </div>
  );
}
