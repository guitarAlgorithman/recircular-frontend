import React, { useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";

// ✅ Fix iconos Leaflet en Vite
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

export default function OffersMap({ offers = [], userLocation, radiusKm = 0.2 }) {
  const center = useMemo(() => {
    if (userLocation?.lat && userLocation?.lng) return [userLocation.lat, userLocation.lng];
    // fallback (Santiago centro) por si no hay ubicación
    return [-33.45, -70.66];
  }, [userLocation]);

  return (
    <div className="card">
      <h3>Mapa</h3>

      <MapContainer center={center} zoom={17} className="map" scrollWheelZoom>
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Tu ubicación + radio */}
        {userLocation?.lat && userLocation?.lng && (
          <>
            <Marker position={[userLocation.lat, userLocation.lng]}>
              <Popup>Tu ubicación</Popup>
            </Marker>

            <Circle
              center={[userLocation.lat, userLocation.lng]}
              radius={radiusKm * 1000}
            />
          </>
        )}

        {/* Ofertas */}
        {offers.map((o) => {
          // Si tu backend devuelve GeoJSON:
          // o.location.coordinates = [lng, lat]
          // Si devuelve {lat,lng}: ajusta abajo
          let lat = o.location?.lat;
          let lng = o.location?.lng;

          if (!lat && !lng && o.location?.coordinates?.length === 2) {
            lng = o.location.coordinates[0];
            lat = o.location.coordinates[1];
          }

          if (!lat || !lng) return null;

          return (
            <Marker key={o._id} position={[lat, lng]}>
              <Popup>
                <div>
                  <strong>Oferta {o._id.slice(-6)}</strong>
                  <ul>
                    {o.items?.map((it, idx) => (
                      <li key={idx}>
                        {it.quantity} x ${it.denom}
                      </li>
                    ))}
                  </ul>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
