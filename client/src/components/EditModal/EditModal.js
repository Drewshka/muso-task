import React from "react";
import Modal from "react-modal";
import EditContent from "../EditContent/EditContent";
import { gigModalStyles } from "../FormModal/FormModal";

export default function EditModal({ showModal, hideEditModalHandler, gig }) {
  return (
    <Modal
      isOpen={showModal}
      onRequestClose={hideEditModalHandler}
      appElement={document.getElementById("root")}
      contentLabel="Edit Gig"
      style={gigModalStyles}>
      <EditContent gig={gig} hideEditModalHandler={hideEditModalHandler} />
    </Modal>
  );
}
