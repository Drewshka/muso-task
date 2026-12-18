import React, { useEffect, useState } from "react";
import SignUpModal from "../SignUpModal/SignUpModal";
import { NavLink } from "react-router-dom";
import "./Header.scss";
import guitar from "../../assets/icons/guitar.svg";

export default function Header() {
  const [showSignUp, setShowSignUp] = useState(false);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    const controller = new AbortController();
    fetch("http://localhost:8080/gigs/local-profile", {
      signal: controller.signal,
    })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (!controller.signal.aborted) setProfile(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setProfile(null);
      });

    return () => controller.abort();
  }, []);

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
            {profile && (
              <div className="header__profile">
                <span>Local profile</span>
                <strong>{profile.name}</strong>
                {Number(process.env.REACT_APP_DEV_POSTER_ID) !== profile.id && (
                  <span className="header__profile-mismatch">Client profile differs</span>
                )}
              </div>
            )}
            <button
              className="header__signup"
              type="button"
              aria-expanded={showSignUp}
              onClick={() => setShowSignUp((open) => !open)}>
              Sign-up
            </button>
          </div>
        </div>
      </div>

      <SignUpModal
        showSignUpModal={showSignUp}
        hideModalHandler={() => setShowSignUp(false)}
      />
    </>
  );
}
