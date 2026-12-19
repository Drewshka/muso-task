import React, { useEffect, useState } from "react";
import axios from "axios";
import SignUpModal from "../SignUpModal/SignUpModal";
import SignInModal from "../SignInModal/SignInModal";
import { NavLink } from "react-router-dom";
import "./Header.scss";
import guitar from "../../assets/icons/guitar.svg";

const apiUrl = "http://localhost:8080";

export default function Header() {
  const [showSignUp, setShowSignUp] = useState(false);
  const [showSignIn, setShowSignIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    axios
      .get(`${apiUrl}/email-auth/me`, {
        withCredentials: true,
        signal: controller.signal,
      })
      .then(({ data }) => setCurrentUser(data.user))
      .catch(() => {
        if (!controller.signal.aborted) setCurrentUser(null);
      });

    return () => controller.abort();
  }, []);

  async function signOut() {
    try {
      await axios.post(`${apiUrl}/email-auth/logout`, null, {
        withCredentials: true,
      });
    } finally {
      setCurrentUser(null);
      window.location.reload();
    }
  }

  return (
    <>
      <div className="header">
        <div className="header__top">
          <h1 className="header__title">
            <NavLink
              to="/"
              style={{ textDecoration: "none" }}
              activeClassName="active">
              Muso-task
              <img
                src={guitar}
                alt="guitar"
                style={{ height: "40px", margin: "0 0 5px 8px" }}
              />
            </NavLink>
          </h1>

          <ul className="header__link">
            <li className="header__link-one">
              <NavLink
                to="/gigs"
                style={{ textDecoration: "none" }}
                activeClassName="active">
                Gigs
              </NavLink>
            </li>
            <li className="header__link-two">
              <NavLink
                to="/map"
                style={{ textDecoration: "none" }}
                activeClassName="active">
                Events Map
              </NavLink>
            </li>
            <li className="header__link-three">
              <NavLink
                to="/users"
                style={{ textDecoration: "none" }}
                activeClassName="active">
                Find a Musician
              </NavLink>
            </li>
          </ul>

          <div className="header__account">
            {currentUser ? (
              <>
                <div className="header__profile">
                  <span>Signed in as</span>
                  <strong>{currentUser.name}</strong>
                </div>
                <button
                  className="header__signup"
                  type="button"
                  onClick={signOut}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <button
                  className="header__signup"
                  type="button"
                  onClick={() => setShowSignIn(true)}>
                  Sign in
                </button>
                <button
                  className="header__signup"
                  type="button"
                  aria-expanded={showSignUp}
                  onClick={() => setShowSignUp((open) => !open)}>
                  Sign-up
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <SignUpModal
        showSignUpModal={showSignUp}
        hideModalHandler={() => setShowSignUp(false)}
      />

      <SignInModal
        isOpen={showSignIn}
        onClose={() => setShowSignIn(false)}
        onSignedIn={(user) => {
          setCurrentUser(user);
          window.location.reload();
        }}
      />
    </>
  );
}
