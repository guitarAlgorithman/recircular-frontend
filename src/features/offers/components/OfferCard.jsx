import React from "react";

export default function OfferCard({
  offer,
  children,
  onClick,
  disabled = false,
}) {
  return (
    <div className={`card offer-card ${disabled ? "disabled" : ""}`}>
      <h3>
        Oferta <strong>{offer._id.slice(-5)}</strong>
      </h3>

      <ul>
        {offer.items.map((it, i) => (
          <li key={i}>
            {it.quantity} x ${it.denom}
          </li>
        ))}
      </ul>

      {offer.location && (
        <p className="small">
          {offer.location.address || "Sin dirección"} -{" "}
          {offer.location.comuna || "Sin comuna"}
        </p>
      )}

      {typeof offer.distanceKm === "number" && (
        <p className="small">
          A <strong>{(offer.distanceKm * 1000).toFixed(0)}m</strong>
        </p>
      )}

      <p className="small">
        Publicada: {new Date(offer.createdAt).toLocaleString()}
      </p>

      {children && <div className="actions">{children}</div>}
    </div>
  );
}
