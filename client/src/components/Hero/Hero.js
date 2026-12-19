import "./Hero.scss";
import { withRouter } from "react-router-dom";
import React from "react";
import Modal from "react-modal";
import axios from "axios";
import { readGenres } from "../MusicianGenres/MusicianGenres";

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

function Hero({ user, history, onEdit, currentUserId }) {
  let subtitle;
  const [modalIsOpen, setIsOpen] = React.useState(false);

  function openModal() {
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

  // *DELETE GIG
  const handleClick = (event) => {
    event.preventDefault();

    let currUserId = user[0].id;

    axios
      .delete(`${apiUrl}/users/${currUserId}`)
      .then((response) => {
        console.log(response.data);

        return axios.get(`${apiUrl}/users`);
      })
      .then(({ data }) => {
        console.log("Single Gig: ", data);

        history.push("/users");
      })
      .catch((error) => {
        console.error("There was an error!", error);
      });

    alert("Deleted successfully");
    window.location.reload(false);
  };

  return (
    <section className="hero">
      {user.map((userProp, i) => {
        const genres = readGenres(userProp.music_genres);
        const initials = (userProp.name ?? "")
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part.charAt(0))
          .join("")
          .toUpperCase();

        const isOwnProfile = currentUserId === Number(userProp.id);

        return (
          <article key={i} className="hero__curr-user__card">
            <div className="hero__profile">
              <div className="hero__avatar" aria-hidden="true">
                <span>{initials || "?"}</span>
                {userProp.profile_photo_url && (
                  <img
                    key={`${userProp.id}:${userProp.profile_photo_url}`}
                    src={userProp.profile_photo_url}
                    alt=""
                    referrerPolicy="no-referrer"
                    onError={(event) => {
                      event.currentTarget.hidden = true;
                    }}
                  />
                )}
              </div>

              <div className="hero__profile-details">
                <div className="hero__profile-heading">
                  <h2>{userProp.name}</h2>
                  {isOwnProfile && onEdit && (
                    <button
                      className="hero__edit-button"
                      type="button"
                      onClick={onEdit}>
                      Edit Profile
                    </button>
                  )}
                </div>

                <p>
                  {[userProp.instrument, userProp.city, userProp.country]
                    .filter(Boolean)
                    .join(" · ")}
                </p>

                {genres.length > 0 && (
                  <ul className="hero__genre-list" aria-label="Music genres">
                    {genres.map((genre) => (
                      <li key={genre}>{genre}</li>
                    ))}
                  </ul>
                )}

                {userProp.bio && <p>{userProp.bio}</p>}

                <div className="hero__profile-actions">
                  {userProp.email && (
                    <a
                      className="hero__contact-button"
                      href={`mailto:${encodeURIComponent(userProp.email)}`}>
                      Contact musician
                    </a>
                  )}
                  {isOwnProfile && (
                    <button
                      className="hero__delete-button"
                      type="button"
                      onClick={openModal}>
                      Delete Profile
                    </button>
                  )}
                </div>
              </div>
            </div>
            <Modal
              isOpen={modalIsOpen}
              onAfterOpen={afterOpenModal}
              onRequestClose={closeModal}
              style={customStyles}
              contentLabel="Example Modal">
              <h2 ref={(_subtitle) => (subtitle = _subtitle)}>Delete User</h2>
              <button onClick={closeModal}>close</button>
              <div>
                Are you sure you'd like to delete this user and relevent gigs?
              </div>
              <form>
                <button onClick={handleClick}>Delete User</button>
              </form>
            </Modal>
          </article>
        );
      })}
    </section>
  );
}

export default withRouter(Hero);
