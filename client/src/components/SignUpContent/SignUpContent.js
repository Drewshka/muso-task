import "./SignUpContent.scss";
import { withRouter } from "react-router-dom";
import { Component } from "react";
import validator from "validator";
import MusicianGenres from "../MusicianGenres/MusicianGenres";

import axios from "axios";
const apiUrl = "http://localhost:8080";

const initialState = {
  name: "",
  address: "",
  city: "",
  country: "",
  phone: "",
  email: "",
  instrument: "",
  bio: "",
  nameError: "",
  addressError: "",
  cityError: "",
  countryError: "",
  phoneError: "",
  emailError: "",
  instrumentError: "",
  bioError: "",
  profilePhotoUrl: "",
  musicGenres: [],
  submitError: "",
};
class SignUpContent extends Component {
  state = initialState;

  handleChange = (event) => {
    const isCheckbox = event.target.type === "checkbox";
    this.setState({
      [event.target.name]: isCheckbox
        ? event.target.checked
        : event.target.value,
    });
  };

  validate = () => {
    let nameError = "";
    let addressError = "";
    let cityError = "";
    let countryError = "";
    let phoneError = "";
    let emailError = "";
    let instrumentError = "";
    let bioError = "";

    if (!this.state.name) {
      nameError = `This field is required`;
    }

    if (!this.state.address) {
      addressError = "This field is required";
    }

    if (!this.state.city) {
      cityError = "This field is required";
    }

    if (!this.state.country) {
      countryError = "This field is required";
    }

    if (!this.state.phone) {
      phoneError = "This field is required";
    }

    if (!this.state.email) {
      emailError = "This field is required";
    }

    if (!this.state.instrument) {
      instrumentError = "This field is required";
    }

    if (!this.state.bio) {
      bioError = "This field is required";
    }

    if (
      nameError ||
      addressError ||
      cityError ||
      countryError ||
      phoneError ||
      emailError ||
      instrumentError ||
      bioError
    ) {
      this.setState({
        nameError,
        addressError,
        cityError,
        countryError,
        phoneError,
        emailError,
        instrumentError,
        bioError,
      });
      return false;
    }

    return true;
  };

  handleSubmit = (event) => {
    event.preventDefault();

    let phone = event.target.phone.value;
    let email = event.target.email.value;

    if (!this.validate()) return;

    const validatePhoneNumber = (number) => {
      const isValidPhoneNumber = validator.isMobilePhone(number);
      return isValidPhoneNumber;
    };

    if (!validatePhoneNumber(phone)) {
      alert("Please enter a valid phone number");
      return false;
    }

    const validateEmail = (Email) => {
      const isValidEmail = validator.isEmail(Email);
      return isValidEmail;
    };

    if (!validateEmail(email)) {
      alert("Please enter a valid email");
      return false;
    }

    this.setState({ submitError: "" });
    axios

      .post(`${apiUrl}/users`, {
        name: event.target.name.value,
        address: event.target.address.value,
        city: event.target.city.value,
        country: event.target.country.value,
        phone: event.target.phone.value || null,
        email: event.target.email.value || null,
        instrument: event.target.instrument.value,
        bio: event.target.bio.value,
        profile_photo_url: this.state.profilePhotoUrl.trim() || null,
        music_genres: this.state.musicGenres,
      })
      .then(() => {
        window.location.reload();
      })
      .catch((error) => {
        this.setState({
          submitError:
            error.response?.data?.message ??
            "Could not create your profile. Please try again.",
        });
      });
  };

  render() {
    return (
      <div className="signUp">
        <h1 className="signUp__header">User Sign-Up</h1>
        <form
          className="signUp__container"
          id="signUp__container"
          name="myForm"
          action="POST"
          onSubmit={this.handleSubmit}>
          <article id="signUp-container1">
            {/* NAME */}
            <div className="signUp__container-name">
              <h4 className="signUp__container-name-title">Enter your name</h4>
              <input
                className="signUp__container-name-input"
                type="text"
                id="name"
                name="name"
                placeholder="Your name"
                value={this.state.name}
                onChange={this.handleChange}
              />
              <div
                className="signUp__container-name-error"
                id="nameError"
                name="nameError">
                {this.state.nameError}
              </div>
            </div>
            {/* ADDRESS */}
            <div className="signUp__container-address">
              <h4 className="signUp__container-address-title">
                What's your address?
              </h4>
              <input
                className="signUp__container-address-input"
                type="text"
                id="address"
                name="address"
                placeholder="Your address"
                value={this.state.address}
                onChange={this.handleChange}
              />
              <div
                className="signUp__container-address-error"
                id="addressError"
                name="addressError">
                {this.state.addressError}
              </div>
            </div>
            {/* CITY */}
            <div className="signUp__container-city">
              <h4 className="signUp__container-city-title">
                What's your city?
              </h4>
              <input
                className="signUp__container-city-input"
                type="text"
                id="city"
                name="city"
                placeholder="Your city"
                value={this.state.city}
                onChange={this.handleChange}
              />
              <div
                className="signUp__container-city-error"
                id="cityError"
                name="cityError">
                {this.state.cityError}
              </div>
            </div>
            {/* COUNTRY */}
            <div className="signUp__container-country">
              <h4 className="signUp__container-country-title">
                Enter your country
              </h4>
              <input
                className="signUp__container-country-input"
                type="text"
                id="country"
                name="country"
                placeholder="Your country"
                value={this.state.country}
                onChange={this.handleChange}
              />
              <div
                className="signUp__container-country-error"
                id="countryError"
                name="countryError">
                {this.state.countryError}
              </div>
            </div>
          </article>

          <article id="signUp-container2">
            {/* PHONE */}
            <div className="signUp__container-phone">
              <h4 className="signUp__container-phone-title">Phone number</h4>
              <input
                className="signUp__container-phone-input"
                type="text"
                id="phone"
                name="phone"
                placeholder="Your phone number"
                value={this.state.phone}
                onChange={this.handleChange}
              />
              <div
                className="signUp__container-phone-error"
                id="phoneError"
                name="phoneError">
                {this.state.phoneError}
              </div>
            </div>
            {/* EMAIL */}
            <div className="signUp__container-email">
              <h4 className="signUp__container-email-title">Email</h4>
              <label id="email"></label>
              <input
                type="text"
                name="email"
                className="signUp__container-email-input"
                id="email"
                placeholder="Your address"
                value={this.state.email}
                onChange={this.handleChange}
              />

              <div
                className="signUp__container-email-error"
                id="emailError"
                name="emailError">
                {this.state.emailError}
              </div>
            </div>
            {/* INSTRUMENT */}
            <div className="signUp__container-instrument">
              <h4 className="signUp__container-instrument-title">Instrument</h4>
              <label id="instrument"></label>
              <input
                type="instrument"
                name="instrument"
                className="signUp__container-instrument-input"
                id="instrument"
                placeholder="Your instrument"
                value={this.state.instrument}
                onChange={this.handleChange}
              />
              <div
                className="signUp__container-instrument-error"
                id="instrumentError"
                name="instrumentError">
                {this.state.instrumentError}
              </div>
            </div>
            {/* BIO */}
            <div className="signUp__container-bio">
              <h4 className="signUp__container-bio-title">A brief bio</h4>
              <textarea
                className="signUp__container-bio-input"
                type="text"
                id="bio"
                name="bio"
                placeholder="Please enter a bio"
                value={this.state.bio}
                onChange={this.handleChange}
              />
              <div
                className="signUp__container-bio-error"
                id="bioError"
                name="bioError">
                {this.state.bioError}
              </div>
            </div>
            <label htmlFor="profile-photo-url">Profile photo URL</label>
            <input
              id="profile-photo-url"
              name="profilePhotoUrl"
              type="url"
              placeholder="https://example.com/photo.jpg"
              value={this.state.profilePhotoUrl}
              onChange={this.handleChange}
            />

            <MusicianGenres
              selected={this.state.musicGenres}
              onChange={(musicGenres) => this.setState({ musicGenres })}
            />

            {this.state.submitError && (
              <p role="alert" style={{ color: "#8b2929" }}>
                {this.state.submitError}
              </p>
            )}
            {/* BUTTONS */}
            <div className="signUp__container-button">
              <button
                className="signUp__container-button-submit"
                type="submit"
                id="submit"
                value="submit">
                Submit
              </button>
              <button
                onClick={this.props.hideModalHandler}
                className="signUp__container-button-cancel"
                type="button"
                id="cancel"
                value="cancel">
                Cancel
              </button>
            </div>
          </article>
        </form>
      </div>
    );
  }
}

export default withRouter(SignUpContent);
