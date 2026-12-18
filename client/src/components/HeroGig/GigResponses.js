import { useState } from "react";
import axios from "axios";
import Modal from "react-modal";
import { gigModalStyles } from "../FormModal/FormModal";

export default function GigResponses({ gigId, isOwner }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [responses, setResponses] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const url = `http://localhost:8080/gigs/${gigId}/responses`;
  const title = isOwner ? "Gig responses" : "I’m interested";

  async function openDialog() {
    setError("");
    setOpen(true);
    if (!isOwner) return;

    setBusy(true);
    setResponses([]);
    try {
      const { data } = await axios.get(url);
      setResponses(data);
    } catch (error) {
      setError(error.response?.data?.message || "Could not load responses.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await axios.post(url, { note, demoUrl });
      setSent(true);
    } catch (error) {
      setError(error.response?.data?.message || "Could not send your response.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button className="heroGig__edit-button" type="button" onClick={openDialog}>
        {isOwner ? "View responses" : title}
      </button>
      <Modal
        isOpen={open}
        onRequestClose={() => setOpen(false)}
        appElement={document.getElementById("root")}
        contentLabel={title}
        style={{
          ...gigModalStyles,
          content: {
            ...gigModalStyles.content,
            maxWidth: "34rem",
            padding: "1.25rem",
            background: "#f5f8fc",
          },
        }}>
        <h2>{title}</h2>
        {error && <p role="alert">{error}</p>}
        {isOwner && busy && <p role="status">Loading responses…</p>}
        {isOwner && !busy && !error && (
          responses.length ? (
            <ul>
              {responses.map((response) => (
                <li key={response.id}>
                  <strong>{response.name}</strong>
                  <p style={{ overflowWrap: "anywhere" }}>{response.note}</p>
                  {response.demo_url && (
                    <a href={response.demo_url} target="_blank" rel="noopener noreferrer">
                      Listen to demo
                    </a>
                  )}
                </li>
              ))}
            </ul>
          ) : <p>No responses yet.</p>
        )}
        {!isOwner && (sent ? <p role="status">Response sent.</p> : (
          <form onSubmit={submit}>
            <label htmlFor="gig-response-note">Message to the poster</label>
            <textarea
              className="form-control mb-3"
              id="gig-response-note"
              rows={4}
              required
              maxLength={500}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            <label htmlFor="gig-response-demo">HTTPS demo link (optional)</label>
            <input
              className="form-control mb-3"
              id="gig-response-demo"
              type="url"
              maxLength={2048}
              value={demoUrl}
              onChange={(event) => setDemoUrl(event.target.value)}
            />
            <button className="heroGig__edit-button" type="submit" disabled={busy}>
              {busy ? "Sending…" : "Send response"}
            </button>
          </form>
        ))}
        <button className="heroGig__edit-button mt-3" type="button" onClick={() => setOpen(false)}>
          Close
        </button>
      </Modal>
    </>
  );
}
