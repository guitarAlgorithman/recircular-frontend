import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../api/client.js";
import { useAuth } from "../../../context/AuthContext.jsx";

export default function CreateOfferPage() {
  const { token } = useAuth();

  const [items, setItems] = useState([
    { denom: 1000, quantity: 1 },
  ]);

  const [location, setLocation] = useState({
    lat: null,
    lng: null,
    address: "",
    comuna: "",
  });

  const [loadingLocation, setLoadingLocation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // -----------------------------
  // Obtener ubicación del navegador
  // -----------------------------
  const getLocation = () => {
    setError("");
    setSuccess("");

    if (!navigator.geolocation) {
      setError("El navegador no soporta geolocalización.");
      return;
    }

    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation((prev) => ({
          ...prev,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }));
        setLoadingLocation(false);
      },
      (err) => {
        setError("No se pudo obtener la ubicación: " + err.message);
        setLoadingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => {
    getLocation();
  }, []);

  // -----------------------------
  // Manejo de filas
  // -----------------------------
  const addItem = () => {
    setItems((prev) => [...prev, { denom: 1000, quantity: 1 }]);
  };

  const removeItem = (idx) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateItem = (idx, field, value) => {
    setItems((prev) =>
      prev.map((row, i) =>
        i === idx ? { ...row, [field]: Number(value) } : row
      )
    );
  };

  // -----------------------------
  // Enviar oferta
  // -----------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!location.lat || !location.lng) {
      setError("No se pudo determinar tu ubicación.");
      return;
    }

    const cleanItems = items
      .map((i) => ({
        denom: Number(i.denom),
        quantity: Number(i.quantity),
      }))
      .filter((i) => i.denom > 0 && i.quantity > 0);

    if (cleanItems.length === 0) {
      setError("Debes ingresar al menos una denominación válida.");
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/api/offers", {
        method: "POST",
        token,
        body: {
          items: cleanItems,
          location,
        },
      });

      setSuccess("✅ Oferta ingresada correctamente.");
      setItems([{ denom: 1000, quantity: 1 }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------
  // Render
  // -----------------------------
  return (
    <div className="page">
      <h2>Crear oferta</h2>

      {error && <p className="error">{error}</p>}
      {success && <p className="info">{success}</p>}

      <div className="card">
        <p>
          <strong>Ubicación:</strong>{" "}
          {location.lat && location.lng
            ? `${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`
            : "No disponible"}
        </p>

        <button type="button" onClick={getLocation} disabled={loadingLocation}>
          {loadingLocation ? "Obteniendo ubicación..." : "Actualizar ubicación"}
        </button>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <h3>Denominaciones</h3>

        {items.map((item, idx) => (
          <div key={idx} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <select
              value={item.denom}
              onChange={(e) => updateItem(idx, "denom", e.target.value)}
            >
              <option value={1000}>$1.000</option>
              <option value={2000}>$2.000</option>
              <option value={5000}>$5.000</option>
              <option value={10000}>$10.000</option>
              <option value={20000}>$20.000</option>
            </select>

            <input
              type="number"
              min="1"
              value={item.quantity}
              onChange={(e) => updateItem(idx, "quantity", e.target.value)}
              style={{ width: 100 }}
            />

            {items.length > 1 && (
              <button type="button" onClick={() => removeItem(idx)}>
                Quitar
              </button>
            )}
          </div>
        ))}

        <button type="button" onClick={addItem}>
          + Agregar denominación
        </button>

        <div style={{ marginTop: 16 }}>
          <button type="submit" disabled={loading}>
            {loading ? "Creando oferta..." : "Crear oferta"}
          </button>
        </div>
      </form>
    </div>
  );
}
