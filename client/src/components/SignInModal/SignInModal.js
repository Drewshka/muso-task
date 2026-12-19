import React, { useState } from "react";
import axios from "axios";
import Modal from "react-modal";
import { gigModalStyles } from "../FormModal/FormModal";

const apiUrl = "http://localhost:8080";

const styles = {
  overlay: gigModalStyles.overlay,
  content: {
    ...gigModalStyles.content,
    maxWidth: "26rem",
    padding: "1.5rem",
    background: "#fff",
  },
};

export default function SignInModal({ isOpen, onClose, onSignedIn }) {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function close() {
    setStep("email");
    setEmail("");
    setCode("");
    setMessage("");
    setError("");
    onClose();
  }

  async function requestCode(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await axios.post(
        `${apiUrl}/email-auth/request`,
        { email },
        { withCredentials: true },
      );
      setMessage(data.message);
      setStep("code");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not send a code. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await axios.post(
        `${apiUrl}/email-auth/verify`,
        { email, code },
        { withCredentials: true },
      );
      onSignedIn(data.user);
      close();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not sign in. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={close}
      appElement={document.getElementById("root")}
      contentLabel="Sign in"
      style={styles}>
      <h2>Sign in</h2>

      {step === "email" ? (
        <form onSubmit={requestCode}>
          <label htmlFor="signin-email">Email</label>
          <input
            id="signin-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              width: "100%",
              boxSizing: "border-box",
              margin: "0.35rem 0 1rem",
            }}
          />
          {error && (
            <p role="alert" style={{ color: "#8b2929" }}>
              {error}
            </p>
          )}
          <button type="submit" disabled={busy}>
            Send code
          </button>{" "}
          <button type="button" onClick={close}>
            Cancel
          </button>
        </form>
      ) : (
        <form onSubmit={verifyCode}>
          <p role="status">{message}</p>
          <label htmlFor="signin-code">6-digit code</label>
          <input
            id="signin-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            style={{
              width: "100%",
              boxSizing: "border-box",
              margin: "0.35rem 0 1rem",
            }}
          />
          {error && (
            <p role="alert" style={{ color: "#8b2929" }}>
              {error}
            </p>
          )}
          <button type="submit" disabled={busy}>
            Sign in
          </button>{" "}
          <button
            type="button"
            onClick={() => {
              setStep("email");
              setCode("");
              setError("");
            }}>
            Use a different email
          </button>
        </form>
      )}
    </Modal>
  );
}
