import axios from "axios";
import L from "leaflet";
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

export default function EventsMap() {
  const mapElement = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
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

          L.circleMarker([Number(gig.latitude), Number(gig.longitude)], {
            radius: 8,
          })
            .addTo(map)
            .bindPopup(popup);
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not load gigs.");
      });

    return () => {
      controller.abort();
      map.remove();
    };
  }, []);

  return (
    <section
      aria-label="Events Map"
      style={{ flex: 1, display: "flex", flexDirection: "column" }}>
      {error && <p role="alert">{error}</p>}
      <div ref={mapElement} style={{ flex: 1, minHeight: "16rem" }} />
    </section>
  );
}
