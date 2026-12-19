import "./UsersPage.scss";
import React, { Component } from "react";
import Hero from "../../components/Hero/Hero";
import UsersList from "../../components/UsersList/UsersList";
import EditUserModal from "../../components/EditUserModal/EditUserModal";
import axios from "axios";
const apiURL = "http://localhost:8080";
const usersURL = `${apiURL}/users`;

export default class UsersPage extends Component {
  state = {
    users: [],
    selectedUser: null,
    showEditUserModal: false,
    currentUser: null,
  };

  //*EDIT USER MODAL HANDLERS
  showEditUserModalHandler = (event) => {
    this.setState({ showEditUserModal: true });
  };

  hideEditUserModalHandler = (event) => {
    this.setState({ showEditUserModal: false });
  };

  fetchUserDetails = () => {
    // *sets default user to first in the array
    let currUserId = this.props.match.params.id
      ? this.props.match.params.id
      : this.state.users[0].id;

    axios
      .get(`${usersURL}/${currUserId}`)

      .then(({ data }) => {
        console.log("Single User: ", data);
        this.setState({
          selectedUser: data,
        });
        // *scroll to top of page when selecting a new video
        window.scrollTo(0, 0);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  componentDidMount() {
    axios
      .get(`${apiURL}/email-auth/me`, { withCredentials: true })
      .then(({ data }) => this.setState({ currentUser: data.user }))
      .catch(() => this.setState({ currentUser: null }));
    axios
      .get(usersURL)
      .then(({ data }) => {
        console.log("Users: ", data);
        this.setState(
          {
            users: data,
          },
          this.fetchUserDetails,
        );
      })
      .catch((err) => {
        console.log(err);
      });
  }

  componentDidUpdate(prevProps) {
    if (prevProps.match.params.id !== this.props.match.params.id) {
      this.fetchUserDetails();
    }
  }

  render() {
    // *filter variable -> filters out user from users list which is being displayed in hero
    const filteredUsers = this.state.selectedUser
      ? this.state.users.filter(
          (user) => user.id !== this.state.selectedUser.id,
        )
      : this.state.users;

    if (this.state.selectedUser === null) {
      return <p>Loading...</p>;
    }

    return (
      <section className="users">
        <EditUserModal
          showEditUserModal={this.state.showEditUserModal}
          hideModalHandler={this.hideEditUserModalHandler}
          user={this.state.selectedUser}></EditUserModal>

        <Hero
          user={this.state.selectedUser}
          users={this.state.users}
          onEdit={this.showEditUserModalHandler}
          currentUserId={
            this.state.currentUser ? this.state.currentUser.id : null
          }
        />

        <UsersList users={filteredUsers} />
      </section>
    );
  }
}
