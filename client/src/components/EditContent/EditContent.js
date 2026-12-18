import "./EditContent.scss";
import { withRouter } from "react-router-dom";
import { Component } from "react";
import GigPinPicker from "../GigPinPicker/GigPinPicker";
import axios from "axios";
const apiUrl = "http://localhost:8080";

const initialState = {
  name: "",
  description: "",
  category: "",
  venue: "",
  address: "",
  date: "",
  time: "",
  nameError: "",
  descriptionError: "",
  categoryError: "",
  venueError: "",
  addressError: "",
  dateError: "",
  timeError: "",
  locationResults: [],
  locationMessage: "",
};
class EditContent extends Component {
  constructor(props) {
    super(props);

    const gig = props.gig[0];

    this.state = {
      ...initialState,
      name: gig.gigName ?? "",
      description: gig.description ?? "",
      category: gig.category ?? "",
      venue: gig.venue ?? "",
      address: gig.address ?? "",
      date: (gig.date ?? "").slice(0, 10),
      time: (gig.time ?? "").slice(0, 5),
      latitude: gig.latitude == null ? null : Number(gig.latitude),
      longitude: gig.longitude == null ? null : Number(gig.longitude),
    };
  }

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
    let categoryError = "";
    let venueError = "";
    let addressError = "";
    let dateError = "";
    let timeError = "";

    if (!this.state.name) {
      nameError = `This field is required`;
    }

    if (!this.state.description) {
      descriptionError = "This field is required";
    }

    if (!this.state.category) {
      venueError = "This field is required";
    }

    if (!this.state.venue) {
      venueError = "This field is required";
    }

    if (!this.state.address) {
      addressError = "This field is required";
    }

    if (!this.state.date) {
      timeError = "This field is required";
    }

    if (!this.state.time) {
      timeError = "This field is required";
    }

    if (
      nameError &&
      descriptionError &&
      categoryError &&
      venueError &&
      addressError &&
      dateError &&
      timeError
    ) {
      this.setState({
        nameError,
        descriptionError,
        categoryError,
        venueError,
        addressError,
        dateError,
        timeError,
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
    });
  };

  handleSubmit = (event) => {
    event.preventDefault();

    const isValid = this.validate();
    // if (isValid) {
    //   // *clear form
    //   this.setState(initialState);
    // }

    let currGigId = this.props.gig[0].id;

    axios

      .put(`${apiUrl}/gigs/${currGigId}`, {
        userName: this.props.gig[0].userName,
        userID: this.props.gig[0].userID,
        gigName: event.target.name.value || this.props.gig[0].gigName,
        description:
          event.target.description.value || this.props.gig[0].description,
        category: event.target.category.value || this.props.gig[0].category,
        venue: event.target.venue.value || this.props.gig[0].venue,
        address: event.target.address.value || this.props.gig[0].address,
        date: event.target.date.value || this.props.gig[0].date,
        time: event.target.time.value || this.props.gig[0].time,
        latitude: this.state.latitude,
        longitude: this.state.longitude,
      })
      .then((response) => {
        console.log("response: ", response.data);
        window.location.reload(false);
      })
      .catch((error) => {
        console.log(error.message);
      });
  };

  render() {
    return (
      <div className="edit">
        <h1>What would you like to change?</h1>
        <form
          className="edit__container"
          id="edit__container"
          name="myForm"
          action="POST"
          onSubmit={this.handleSubmit}>
          {/* NAME INPUT */}
          <article id="editContainer1">
            <div className="edit__container-name">
              <h4 className="edit__container-name-title">Name</h4>
              <input
                className="edit__container-name-input"
                type="text"
                id="name"
                name="name"
                placeholder="Please name your gig"
                value={this.state.name}
                onChange={this.handleChange}
              />
              <div
                className="edit__container-name-error"
                id="nameError"
                name="nameError">
                {this.state.nameError}
              </div>
            </div>
            {/* DESCRIPTION INPUT */}
            <div className="edit__container-description">
              <h4 className="edit__container-description-title">
                Gig Description
              </h4>
              <textarea
                className="edit__container-description-input"
                type="text"
                id="description"
                name="description"
                placeholder="Please describe the gig"
                value={this.state.description}
                onChange={this.handleChange}
              />
              <div
                className="edit__container-description-error"
                id="descriptionError"
                name="descriptionError">
                {this.state.descriptionError}
              </div>
            </div>
            {/* RADIO BUTTONS INPUT */}
            <div className="edit__container-category">
              <h4 className="edit__container-category-title">Category</h4>
              <div className="edit__container-category-list">
                <div className="edit__container-category-list-container">
                  <input
                    type="radio"
                    id="Performance"
                    name="category"
                    value="Performance"
                    checked={this.state.category === "Performance"}
                    onChange={this.handleChange}
                  />
                  <label htmlFor="Performance" id="Performance">
                    Performance
                  </label>
                </div>
                <div className="edit__container-category-list-container2">
                  <input
                    type="radio"
                    id="Recording"
                    name="category"
                    value="Recording"
                    checked={this.state.category === "Recording"}
                    onChange={this.handleChange}
                  />
                  <label htmlFor="Recording" id="Recording">
                    Recording
                  </label>
                </div>
                <div className="edit__container-category-list-container3">
                  <input
                    type="radio"
                    id="Education"
                    name="category"
                    value="Education"
                    checked={this.state.category === "Education"}
                    onChange={this.handleChange}
                  />
                  <label htmlFor="Education" id="Education">
                    Education
                  </label>
                </div>
                <div
                  className="edit__container-category-error"
                  id="categoryError"
                  name="categoryError">
                  {this.state.categoryError}
                </div>
              </div>
            </div>
          </article>
          {/* VENUE INPUT */}
          <article id="editContainer2">
            <div className="edit__container-venue">
              <h4 className="edit_container-venue-title" id="venue-title">
                Venue
              </h4>
              <input
                className="edit__container-venue-input"
                type="text"
                id="venue"
                name="venue"
                placeholder="Please add a venue"
                value={this.state.venue}
                onChange={this.handleChange}
              />
              <div
                className="edit__container-venue-error"
                id="venueError"
                name="venueError">
                {this.state.venueError}
              </div>
            </div>
            {/* ADDRESS INPUT */}
            <div className="edit__container-address">
              <h4 className="edit__container-address-title">Address</h4>
              <input
                className="edit__container-address-input"
                type="text"
                id="address"
                name="address"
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
              <p>Click the map to place a new pin if you change the address.</p>
              <GigPinPicker
                latitude={this.state.latitude}
                longitude={this.state.longitude}
                onPick={this.handlePinPick}
              />
              <div
                className="edit__container-address-error"
                id="addressError"
                name="addressError">
                {this.state.addressError}
              </div>
            </div>
            {/* DATE INPUT */}
            <div className="edit__container-date">
              <h4 className="form__container-date-title">Date</h4>
              <label id="date"></label>
              <input
                type="date"
                name="date"
                className="edit__container-date-input"
                id="date"
                placeholder="Please add the address"
                value={this.state.date}
                onChange={this.handleChange}
              />
              <div
                className="edit__container-date-error"
                id="dateError"
                name="dateError">
                {this.state.dateError}
              </div>
            </div>
            {/* TIME INPUT */}
            <div className="edit__container-time">
              <h4 className="edit__container-time-title">Time</h4>
              <label id="time"></label>
              <input
                type="time"
                name="time"
                className="form__container-time-input"
                id="time"
                placeholder="Please add the address"
                value={this.state.time}
                onChange={this.handleChange}
              />
              <div
                className="edit__container-time-error"
                id="timeError"
                name="timeError">
                {this.state.timeError}
              </div>
            </div>
            {/* BUTTONS */}
            <div className="edit__container-button">
              <button
                className="edit__container-button-submit"
                type="submit"
                id="submit"
                value="submit">
                Submit
              </button>

              <button
                onClick={this.props.hideEditModalHandler}
                className="edit__container-button-cancel"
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

export default withRouter(EditContent);
