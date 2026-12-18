import GigPinPicker from "../GigPinPicker/GigPinPicker";
import { withRouter } from "react-router-dom";
import "./FormContent.scss";
import { Component } from "react";
import axios from "axios";
const apiUrl = "http://localhost:8080";

const initialState = {
  name: "",
  description: "",
  venue: "",
  address: "",
  date: "",
  time: "",
  category: "",
  nameError: "",
  descriptionError: "",
  venueError: "",
  addressError: "",
  dateError: "",
  timeError: "",
  categoryError: "",
  latitude: null,
  longitude: null,
  submitError: "",
  locationResults: [],
  locationMessage: "",
  postingType: "general",
  instrumentNeeded: "",
  payCad: "",
};

class FormContent extends Component {
  state = initialState;

  componentWillUnmount() {
    this.cancelLocationSearch();
  }

  cancelLocationSearch = () => {
    clearTimeout(this.locationTimer);
    if (this.locationRequest) this.locationRequest.abort();
  };

  handleChange = (event) => {
    const { name, type, checked, value } = event.target;
    this.setState({ [name]: type === "checkbox" ? checked : value });

    if (name === "venue" || name === "address") {
      this.cancelLocationSearch();
      this.setState({
        latitude: null,
        longitude: null,
        locationResults: [],
        locationMessage: "",
      });

      const query = value.trim();
      if (query.length >= 3) {
        this.locationTimer = setTimeout(() => this.searchLocations(query), 350);
      }
    }
  };

  searchLocations = async (query) => {
    const request = new AbortController();
    this.locationRequest = request;
    try {
      const { data } = await axios.get(`${apiUrl}/gigs/locations`, {
        params: { q: query },
        signal: request.signal,
      });
      if (request.signal.aborted) return;
      this.setState({
        locationResults: data.results,
        locationMessage: data.externalUnavailable
          ? "Online lookup is unavailable. You can still place a pin manually."
          : data.results.length
            ? ""
            : "No matches. Try the street address or place a pin.",
      });
    } catch (error) {
      if (!request.signal.aborted) {
        this.setState({
          locationMessage:
            "Location lookup failed. You can still place a pin manually.",
        });
      }
    }
  };

  selectLocation = ({ venue, address, latitude, longitude }) => {
    this.cancelLocationSearch();
    this.setState((state) => ({
      venue: venue || state.venue,
      address,
      latitude,
      longitude,
      locationResults: [],
      locationMessage: "",
      submitError: "",
    }));
  };

  validate = () => {
    let nameError = "";
    let descriptionError = "";
    let venueError = "";
    let addressError = "";
    let dateError = "";
    let timeError = "";
    let categoryError = "";

    if (!this.state.name) {
      nameError = `This field is required`;
    }

    if (!this.state.description) {
      descriptionError = "This field is required";
    }

    if (!this.state.venue) {
      venueError = "This field is required";
    }

    if (!this.state.address) {
      addressError = "This field is required";
    }

    if (!this.state.date) {
      dateError = "This field is required";
    }

    if (!this.state.time) {
      timeError = "This field is required";
    }

    if (!this.state.category) {
      categoryError = "This field is required";
    }

    if (
      nameError ||
      descriptionError ||
      venueError ||
      addressError ||
      dateError ||
      timeError ||
      categoryError
    ) {
      this.setState({
        nameError,
        descriptionError,
        venueError,
        addressError,
        dateError,
        timeError,
        categoryError,
      });
      return false;
    }

    return true;
  };

  handlePinPick = ({ latitude, longitude }) => {
    this.cancelLocationSearch();
    this.setState({
      latitude,
      longitude,
      locationResults: [],
      locationMessage: "",
      submitError: "",
    });
  };

  handleSubmit = async (event) => {
    event.preventDefault();
    if (!this.validate()) return;
    if (this.state.latitude == null || this.state.longitude == null) {
      this.setState({ submitError: "Place a pin on the map before posting." });
      return;
    }

    const {
      name,
      description,
      category,
      venue,
      address,
      date,
      time,
      latitude,
      longitude,
    } = this.state;

    this.setState({ submitError: "" });

    try {
      await axios.post(`${apiUrl}/gigs`, {
        userID: this.props.user[0].id,
        gigName: name,
        description,
        category,
        venue,
        address,
        date,
        time,
        latitude,
        longitude,
        posting_type: this.state.postingType,
        instrument_needed:
          this.state.postingType === "substitute"
            ? this.state.instrumentNeeded.trim()
            : null,
        pay_cad:
          this.state.postingType === "substitute" && this.state.payCad !== ""
            ? Number(this.state.payCad)
            : null,
      });
      if (this.props.onPosted) {
        this.props.onPosted();
      } else {
        this.props.history.push("/gigs");
      }
    } catch (error) {
      this.setState({
        submitError:
          error.response?.data?.message ??
          "Could not save the gig. Please try again.",
      });
    }
  };

  render() {
    return (
      <div className="form">
        <h2 className="form__header">Post a Gig!</h2>
        <form
          className="form__container"
          id="form__container"
          name="myForm"
          action="POST"
          onSubmit={this.handleSubmit}
          autoComplete="off">
          <article id="container1">
            <label
              className="form__container-name-title"
              htmlFor="posting-type">
              Posting type
            </label>
            <select
              id="posting-type"
              name="postingType"
              value={this.state.postingType}
              onChange={this.handleChange}>
              <option value="general">General gig</option>
              <option value="substitute">Need a sub</option>
            </select>

            {this.state.postingType === "substitute" && (
              <>
                <label
                  className="form__container-name-title"
                  htmlFor="instrument-needed">
                  Instrument needed
                </label>
                <input
                  id="instrument-needed"
                  name="instrumentNeeded"
                  value={this.state.instrumentNeeded}
                  onChange={this.handleChange}
                  maxLength={80}
                  placeholder="e.g. Keys"
                  required
                />

                <label className="form__container-name-title" htmlFor="pay-cad">
                  Pay for the gig (CAD)
                </label>
                <input
                  id="pay-cad"
                  name="payCad"
                  type="number"
                  min="0"
                  max="999999.99"
                  step="0.01"
                  value={this.state.payCad}
                  onChange={this.handleChange}
                  required
                />
              </>
            )}
            {/* NAME */}
            <div className="form__container-name">
              <h4 className="form__container-name-title">Gig Name</h4>
              <input
                className="form__container-name-input"
                type="text"
                id="name"
                name="name"
                placeholder="Please name your gig"
                value={this.state.name}
                onChange={this.handleChange}
              />
              <div
                className="form__container-name-error"
                id="nameError"
                name="nameError">
                {this.state.nameError}
              </div>
            </div>
            {/* DESCRIPTION */}
            <div className="form__container-description">
              <h4 className="form__container-description-title">
                Gig Description
              </h4>
              <textarea
                className="form__container-description-input"
                type="text"
                id="description"
                name="description"
                placeholder="Please describe the gig"
                value={this.state.description}
                onChange={this.handleChange}
              />
              <div
                className="form__container-description-error"
                id="descriptionError"
                name="descriptionError">
                {this.state.descriptionError}
              </div>
            </div>
            {/* CATEGORY */}
            <div className="form__container-category">
              <h4 className="form__container-category-title">Category</h4>
              <div className="form__container-category-list">
                <div className="form__container-category-list-container">
                  <input
                    type="radio"
                    id="Performance"
                    name="category"
                    value="Performance"
                    onChange={this.handleChange}
                  />
                  <label htmlFor="Performance" id="Performance">
                    Performance
                  </label>
                </div>
                <div className="form__container-category-list-container2">
                  <input
                    type="radio"
                    id="Recording"
                    name="category"
                    value="Recording"
                    onChange={this.handleChange}
                  />
                  <label htmlFor="Recording" id="Recording">
                    Recording
                  </label>
                </div>
                <div className="form__container-category-list-container3">
                  <input
                    type="radio"
                    id="Education"
                    name="category"
                    value="Education"
                    onChange={this.handleChange}
                  />
                  <label htmlFor="Education" id="Education">
                    Education
                  </label>
                </div>
              </div>
              <div
                className="form__container-category-error"
                id="categoryError"
                name="categoryError">
                {this.state.categoryError}
              </div>
            </div>
            <div className="form__schedule">
              {/* DATE */}
              <div className="form__container-date">
                <label className="form__container-date-title" htmlFor="date">
                  Date
                </label>
                <input
                  type="date"
                  name="date"
                  className="form__container-date-input"
                  id="date"
                  value={this.state.date}
                  onChange={this.handleChange}
                />

                <div
                  className="form__container-date-error"
                  id="dateError"
                  name="dateError">
                  {this.state.dateError}
                </div>
              </div>
              {/* TIME */}
              <div className="form__container-time">
                <label className="form__container-time-title" htmlFor="time">
                  Time
                </label>
                <input
                  type="time"
                  name="time"
                  className="form__container-time-input"
                  id="time"
                  value={this.state.time}
                  onChange={this.handleChange}
                />
                <div
                  className="form__container-time-error"
                  id="timeError"
                  name="timeError">
                  {this.state.timeError}
                </div>
              </div>
            </div>
          </article>

          <article id="container2">
            {/* VENUE */}
            <div className="form__container-venue">
              <h4 className="form__container-venue-title">Venue</h4>
              <input
                className="form__container-venue-input"
                type="text"
                id="venue"
                name="venue"
                placeholder="Search by venue name"
                value={this.state.venue}
                onChange={this.handleChange}
              />
              <div
                className="form__container-venue-error"
                id="venueError"
                name="venueError">
                {this.state.venueError}
              </div>
            </div>
            {/* ADDRESS */}
            <div className="form__container-address">
              <h4 className="form__container-address-title">Address</h4>
              <input
                className="form__container-address-input"
                type="text"
                id="address"
                name="address"
                placeholder="Search by street address"
                value={this.state.address}
                onChange={this.handleChange}
              />
              {this.state.locationResults.length > 0 && (
                <ul aria-label="Location suggestions">
                  {this.state.locationResults.map((location) => (
                    <li key={JSON.stringify(location)}>
                      <button
                        type="button"
                        onClick={() => this.selectLocation(location)}>
                        {location.venue ? `${location.venue} — ` : ""}
                        {location.address}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {this.state.locationResults.length > 0 && (
                <small>
                  Online results by{" "}
                  <a href="https://www.geoapify.com/">Geoapify</a> and{" "}
                  <a href="https://www.openstreetmap.org/copyright">
                    OpenStreetMap
                  </a>
                  .
                </small>
              )}
              {this.state.locationMessage && (
                <p role="status">{this.state.locationMessage}</p>
              )}
              <p role="status">
                {this.state.latitude != null && this.state.longitude != null
                  ? "Pin selected. Click the map to move it."
                  : "No pin selected. Click the map below to place one."}
              </p>
              <GigPinPicker
                onPick={this.handlePinPick}
                latitude={this.state.latitude}
                longitude={this.state.longitude}
              />
              <div
                className="form__container-address-error"
                id="addressError"
                name="addressError">
                {this.state.addressError}
              </div>
            </div>

            {/* BUTTONS */}
            <div className="form__container-button">
              <button
                className="form__container-button-submit"
                type="submit"
                id="submit"
                value="submit">
                Submit
              </button>

              {this.state.submitError && (
                <p role="alert">{this.state.submitError}</p>
              )}

              <button
                onClick={this.props.hideModalHandler}
                className="form__container-button-cancel"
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

export default withRouter(FormContent);
