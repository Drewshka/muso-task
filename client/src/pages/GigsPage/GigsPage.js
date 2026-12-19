import "./GigsPage.scss";
import React, { Component } from "react";
import GigsList, { sortGigs } from "../../components/GigsList/GigsList";
import HeroGig from "../../components/HeroGig/HeroGig";
import EditModal from "../../components/EditModal/EditModal";
import FormModal from "../../components/FormModal/FormModal";
import axios from "axios";

const apiURL = "http://localhost:8080";
const gigsURL = `${apiURL}/gigs`;

export default class GigsPage extends Component {
  state = {
    gigs: [],
    selectedGig: null,
    showModal: false,
    showPostModal: false,
    currentUser: null,
  };

  showEditModalHandler = (event) => {
    this.setState({ showModal: true });
  };

  hideEditModalHandler = (event) => {
    this.setState({ showModal: false });
  };

  fetchGigDetails = () => {
    const firstGig = sortGigs(this.state.gigs)[0];
    const currGigId = this.props.match.params.id || (firstGig && firstGig.id);
    if (currGigId == null) {
      this.setState({ selectedGig: [] });
      return;
    }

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
    axios
      .get(`${apiURL}/email-auth/me`)
      .then(({ data }) => this.setState({ currentUser: data.user }))
      .catch(() => this.setState({ currentUser: null }));

    this.fetchGigs();
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevProps.match.params.id !== this.props.match.params.id) {
      this.fetchGigDetails();
    }
  }

  render() {
    const { currentUser } = this.state;
    if (this.state.selectedGig === null) {
      return <p>Loading...</p>;
    }

    return (
      <section className="gigs">
        {currentUser && (
          <div className="gigs__header">
            <button
              className="gigs__button"
              type="button"
              onClick={() => this.setState({ showPostModal: true })}>
              Post a Gig
            </button>
          </div>
        )}

        <FormModal
          showModal={this.state.showPostModal}
          user={currentUser ? [{ id: currentUser.id }] : []}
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
          localOwnerId={currentUser ? currentUser.id : null}
        />
        <GigsList gigs={this.state.gigs} />
      </section>
    );
  }
}
