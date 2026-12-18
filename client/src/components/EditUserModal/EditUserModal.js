import React from "react";
import Modal from "react-modal";
import EditUserContent from "../EditUserContent/EditUserContent";
import { gigModalStyles } from "../FormModal/FormModal";

export default function EditUserModal({
  showEditUserModal,
  hideModalHandler,
  user,
}) {
  return (
    <Modal
      isOpen={showEditUserModal}
      onRequestClose={hideModalHandler}
      appElement={document.getElementById("root")}
      contentLabel="Edit User"
      style={gigModalStyles}>
      <EditUserContent user={user} hideModalHandler={hideModalHandler} />
    </Modal>
  );
}
