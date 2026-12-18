import "./GigsPage.scss";
import React, { Component } from "react";
import GigsList from "../../components/GigsList/GigsList";
import HeroGig from "../../components/HeroGig/HeroGig";
import EditModal from "../../components/EditModal/EditModal";
import FormModal from "../../components/FormModal/FormModal";
import axios from "axios";

const apiURL = "http://localhost:8080";
const gigsURL = `${apiURL}/gigs`;

const devPosterId =
  process.env.NODE_ENV === "development"
    ? Number(process.env.REACT_APP_DEV_POSTER_ID)
    : 0;

const canPostLocally = Number.isInteger(devPosterId) && devPosterId > 0;

export default class GigsPage extends Component {
  state = {
    gigs: [],
    selectedGig: null,
    showModal: false,
    showPostModal: false,
  };

  showEditModalHandler = (event) => {
    this.setState({ showModal: true });
  };

  hideEditModalHandler = (event) => {
    this.setState({ showModal: false });
  };

  fetchGigDetails = () => {
    // *sets default user to first in the array
    let currGigId = this.props.match.params.id
      ? this.props.match.params.id
      : this.state.gigs[0].id;

    axios
      .get(`${gigsURL}/${currGigId}`)

      .then(({ data }) => {
        console.log("Single Gig: ", data);
        this.setState({
          selectedGig: data,
        });
        // *scroll to top of page when selecting a new video
        window.scrollTo(0, 0);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  fetchGigs = () => {
    axios
      .get(gigsURL)
      .then(({ data }) => {
        this.setState({ gigs: data }, this.fetchGigDetails);
      })
      .catch((error) => {
        console.error("Could not load gigs:", error);
      });
  };

  componentDidMount() {
    this.fetchGigs();
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevProps.match.params.id !== this.props.match.params.id) {
      this.fetchGigDetails();
    }
  }

  render() {
    // *filter variable -> filters out gig from gigs list which is being displayed in hero
    const filteredGigs = this.state.selectedGig
      ? this.state.gigs.filter((gig) => gig.id !== this.state.selectedGig.id)
      : this.state.gigs;

    if (this.state.selectedGig === null) {
      return <p>Loading...</p>;
    }

    return (
      <section className="gigs">
        <div className="gigs__header">
          <h1 className="gigs__title">Gigs</h1>
          {canPostLocally && (
            <button
              className="gigs__button"
              type="button"
              onClick={() => this.setState({ showPostModal: true })}>
              Post a Gig
            </button>
          )}
        </div>

        <FormModal
          showModal={this.state.showPostModal}
          user={[{ id: devPosterId }]}
          hideModalHandler={() => this.setState({ showPostModal: false })}
          onPosted={() => {
            this.setState({ showPostModal: false });
            this.fetchGigs();
          }}
        />

        <EditModal
          showModal={this.state.showModal}
          hideEditModalHandler={this.hideEditModalHandler}
          gig={this.state.selectedGig}></EditModal>

        <HeroGig
          gig={this.state.selectedGig}
          onEdit={this.showEditModalHandler}
        />
        <GigsList gigs={filteredGigs} />
      </section>
    );
  }
}
