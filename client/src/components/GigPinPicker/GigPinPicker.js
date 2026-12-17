import L from "leaflet";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export default function GigPinPicker({ onPick }) {
  const mapElement = useRef(null);

  useEffect(() => {
    const map = L.map(mapElement.current).setView([43.6532, -79.3832], 13);
    const pin = L.circleMarker([0, 0], { radius: 8 });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    }).addTo(map);

    map.on("click", ({ latlng }) => {
      pin.setLatLng(latlng).addTo(map);
      onPick({ latitude: latlng.lat, longitude: latlng.lng });
    });

    return () => map.remove();
  }, [onPick]);

  return <div ref={mapElement} style={{ height: "240px", width: "100%" }} />;
}
