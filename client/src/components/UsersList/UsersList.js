import "./UsersList.scss";
import { Link } from "react-router-dom";

export default function UsersList({ users }) {
  return (
    <section className="list" aria-labelledby="users-list-title">
      <h2 className="list__header" id="users-list-title">
        Users List
      </h2>
      <div className="list__container">
        <table className="list__table" aria-labelledby="users-list-title">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">City</th>
              <th scope="col">Country</th>
              <th scope="col">Instrument</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <th scope="row">
                  <Link to={`/users/${user.id}`}>{user.name}</Link>
                </th>
                <td>{user.city}</td>
                <td>{user.country}</td>
                <td>{user.instrument}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
