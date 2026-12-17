import L from "leaflet";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export default function GigPinPicker({ onPick, latitude, longitude }) {
  const mapElement = useRef(null);

  const mapRef = useRef(null);
  const pinRef = useRef(null);
  const clickedLocation = useRef(null);

  useEffect(() => {
    const map = L.map(mapElement.current).setView([43.6532, -79.3832], 13);
    const pin = L.circleMarker([0, 0], { radius: 8 });

    mapRef.current = map;
    pinRef.current = pin;

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    }).addTo(map);

    map.on("click", ({ latlng }) => {
      clickedLocation.current = [latlng.lat, latlng.lng];
      onPick({ latitude: latlng.lat, longitude: latlng.lng });
    });

    return () => {
      map.remove();
      mapRef.current = null;
      pinRef.current = null;
      clickedLocation.current = null;
    };
  }, [onPick]);

  useEffect(() => {
    const map = mapRef.current;
    const pin = pinRef.current;
    if (latitude == null || longitude == null) {
      pin.remove();
      clickedLocation.current = null;
      return;
    }

    const location = [latitude, longitude];
    pin.setLatLng(location).addTo(map);
    const clicked = clickedLocation.current;
    if (!clicked || clicked[0] !== latitude || clicked[1] !== longitude) {
      map.setView(location, Math.max(16, map.getZoom()));
    }
    clickedLocation.current = null;
  }, [latitude, longitude]);

  return <div ref={mapElement} style={{ height: "240px", width: "100%" }} />;
}
