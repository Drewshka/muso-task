import GigResponses from "./GigResponses";
import { withRouter } from "react-router-dom";
import "./HeroGig.scss";
import React from "react";
import Modal from "react-modal";
import axios from "axios";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
const apiUrl = "http://localhost:8080";

const customStyles = {
  content: {
    top: "50%",
    left: "50%",
    right: "auto",
    bottom: "auto",
    marginRight: "-50%",
    transform: "translate(-50%, -50%)",
  },
};

function GigLocationMap({ latitude, longitude, venue }) {
  const mapElement = React.useRef(null);
  const lat = latitude == null ? NaN : Number(latitude);
  const lng = longitude == null ? NaN : Number(longitude);
  const hasLocation = Number.isFinite(lat) && Number.isFinite(lng);

  React.useEffect(() => {
    if (!hasLocation) return;

    const position = [lat, lng];
    const map = L.map(mapElement.current, {
      scrollWheelZoom: false,
    }).setView(position, 16);

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    }).addTo(map);

    L.circleMarker(position, { radius: 7 }).addTo(map);

    return () => map.remove();
  }, [hasLocation, lat, lng]);

  if (!hasLocation) return null;

  return (
    <div
      ref={mapElement}
      className="heroGig__map"
      role="region"
      aria-label={`Map for ${venue}`}
    />
  );
}

function HeroGig({ gig, history, onEdit, localOwnerId }) {
  let subtitle;
  const [deleteError, setDeleteError] = React.useState("");
  const [deleting, setDeleting] = React.useState(false);
  const [modalIsOpen, setIsOpen] = React.useState(false);
  const [statusError, setStatusError] = React.useState("");
  const [savingStatus, setSavingStatus] = React.useState(false);

  async function changeStatus(gigId, status) {
    setStatusError("");
    setSavingStatus(true);

    try {
      await axios.patch(`${apiUrl}/gigs/${gigId}/status`, { status });
      window.location.reload();
    } catch (error) {
      setStatusError(
        error.response?.data?.message || "Could not update the gig status.",
      );
      setSavingStatus(false);
    }
  }

  function openModal() {
    setDeleteError("");
    setIsOpen(true);
  }

  function afterOpenModal() {
    // *references are now sync'd and can be accessed.
    subtitle.style.color = "#f00";
  }

  Modal.setAppElement(document.getElementById("root"));

  function closeModal() {
    setIsOpen(false);
  }

  async function handleDelete(event) {
    event.preventDefault();
    setDeleteError("");
    setDeleting(true);
    try {
      await axios.delete(`${apiUrl}/gigs/${gig[0].id}`);
      history.replace("/gigs");
      window.location.reload();
    } catch (error) {
      setDeleteError(error.response?.data?.message || "Could not delete the gig.");
      setDeleting(false);
    }
  }

  return (
    <div className="heroGig">
      <section className="heroGig__curr-gig">
        {gig.map((gigProp, i) => {
          const filled = gigProp.availability_status === "filled";
          const ownsGig = localOwnerId === Number(gigProp.userID);
          return (
            <article key={i} className="heroGig__curr-gig__card">
              <div className="heroGig__card-header">
                <h2 className="heroGig__curr-gig__card-name">
                  {gigProp.gigName}
                </h2>
                {onEdit && ownsGig && (
                  <button
                    className="heroGig__edit-button"
                    type="button"
                    onClick={onEdit}>
                    Edit Gig
                  </button>
                )}
              </div>

              <div className="heroGig__body">
                <div className="heroGig__details">
                  <p className="heroGig__category">{gigProp.category}</p>
                  {gigProp.posting_type === "substitute" && (
                    <p>
                      <strong>Need a sub · {gigProp.instrument_needed}</strong>
                      {" · "}
                      {Number(gigProp.pay_cad) === 0
                        ? "Unpaid"
                        : new Intl.NumberFormat("en-CA", {
                            style: "currency",
                            currency: "CAD",
                          }).format(Number(gigProp.pay_cad))}
                    </p>
                  )}
                  <p>
                    <strong>{gigProp.venue}</strong>
                    <br />
                    {gigProp.address}
                  </p>
                  <p>
                    {gigProp.date} · {gigProp.time}
                  </p>
                  <p>{gigProp.description}</p>

                  <div className="heroGig__actions">
                    {localOwnerId != null && (ownsGig || !filled) && (
                      <GigResponses
                        key={gigProp.id}
                        gigId={gigProp.id}
                        isOwner={ownsGig}
                      />
                    )}
                    {gigProp.email ? (
                      <a
                        className="heroGig__contact"
                        href={`mailto:${encodeURIComponent(gigProp.email)}?subject=${encodeURIComponent(
                          `Muso-task: ${gigProp.gigName}`,
                        )}`}>
                        Contact poster
                      </a>
                    ) : (
                      <span>No contact email listed</span>
                    )}
                    {ownsGig && (
                      <button className="heroGig__delete" type="button" onClick={openModal}>
                        Delete Gig
                      </button>
                    )}
                    {/* Below the category */}
                    <p>
                      <strong>{filled ? "Filled" : "Open"}</strong>
                    </p>
                    {/* Inside the actions row */}
                    {ownsGig && (
                      <button
                        className="heroGig__edit-button"
                        type="button"
                        disabled={savingStatus}
                        onClick={() =>
                          changeStatus(gigProp.id, filled ? "open" : "filled")
                        }>
                        {filled ? "Reopen gig" : "Mark as filled"}
                      </button>
                    )}
                    {statusError && <p role="alert">{statusError}</p>}
                  </div>
                </div>

                <GigLocationMap
                  latitude={gigProp.latitude}
                  longitude={gigProp.longitude}
                  venue={gigProp.venue}
                />
              </div>

              <Modal
                isOpen={modalIsOpen}
                onAfterOpen={afterOpenModal}
                onRequestClose={closeModal}
                style={customStyles}
                contentLabel="Example Modal">
                <h2 ref={(_subtitle) => (subtitle = _subtitle)}>Delete Gig</h2>
                <button onClick={closeModal}>close</button>
                <div>Are you sure you'd like to delete this gig?</div>
                <form onSubmit={handleDelete}>
                  {deleteError && <p role="alert">{deleteError}</p>}
                  <button type="submit" disabled={deleting}>Delete Gig</button>
                </form>
              </Modal>
            </article>
          );
        })}
      </section>
    </div>
  );
}

export default withRouter(HeroGig);
