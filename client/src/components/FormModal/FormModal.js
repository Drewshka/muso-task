import "bootstrap/dist/css/bootstrap.min.css";
import React from "react";
import Modal from "react-modal";
import FormContent from "../FormContent/FormContent";

export const gigModalStyles = {
  overlay: {
    backgroundColor: "rgba(15, 35, 64, 0.65)",
    zIndex: 2000,
    display: "grid",
    placeItems: "center",
    padding: "1rem",
  },
  content: {
    position: "relative",
    inset: "auto",
    width: "100%",
    minWidth: 0,
    maxWidth: "64rem",
    maxHeight: "calc(100vh - 2rem)",
    overflow: "auto",
    padding: 0,
    border: "none",
    borderRadius: "8px",
    background: "transparent",
  },
};

export default function FormModal({
  showModal,
  hideModalHandler,
  user,
  onPosted,
}) {
  return (
    <Modal
      isOpen={showModal}
      onRequestClose={hideModalHandler}
      appElement={document.getElementById("root")}
      contentLabel="Post a Gig"
      style={gigModalStyles}>
      <FormContent
        user={user}
        hideModalHandler={hideModalHandler}
        onPosted={onPosted}
      />
    </Modal>
  );
}
