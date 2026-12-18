import axios from "axios";
import L from "leaflet";
import { useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

export default function EventsMap() {
  const mapElement = useRef(null);
  const { search } = useLocation();
  const selectedGigId = new URLSearchParams(search).get("gig");
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    const map = L.map(mapElement.current).setView([43.6532, -79.3832], 13);
    const controller = new AbortController();

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    }).addTo(map);

    axios
      .get("http://localhost:8080/gigs", { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;

        let selectedMarker;
        data.forEach((gig) => {
          if (gig.latitude == null || gig.longitude == null) return;

          const popup = document.createElement("div");
          const title = document.createElement("strong");
          const venue = document.createElement("div");
          const address = document.createElement("div");

          title.textContent = gig.gigName;
          venue.textContent = gig.venue;
          address.textContent = gig.address;
          popup.append(title, venue, address);

          const selected = String(gig.id) === selectedGigId;
          const marker = L.circleMarker([Number(gig.latitude), Number(gig.longitude)], {
            radius: selected ? 11 : 8,
            color: selected ? "#0f2340" : "#3388ff",
            fillOpacity: selected ? 0.65 : 0.2,
          })
            .addTo(map)
            .bindPopup(popup);
          if (selected) selectedMarker = marker;
        });

        if (selectedMarker) {
          map.setView(selectedMarker.getLatLng(), 16);
          selectedMarker.bringToFront().openPopup();
        } else if (selectedGigId) {
          setError("This gig has no available map pin.");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not load gigs.");
      });

    return () => {
      controller.abort();
      map.remove();
    };
  }, [selectedGigId]);

  return (
    <section
      aria-label="Events Map"
      style={{ flex: 1, display: "flex", flexDirection: "column" }}>
      {error && <p role="alert">{error}</p>}
      <div ref={mapElement} style={{ flex: 1, minHeight: "16rem" }} />
    </section>
  );
}
