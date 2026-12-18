import "../UsersList/UsersList.scss";
import { Link } from "react-router-dom";

export default function GigsList({ gigs }) {
  return (
    <section className="list" aria-labelledby="gigs-list-title">
      <h2 className="list__header" id="gigs-list-title">
        Gigs List
      </h2>

      <div className="list__container">
        <table className="list__table" aria-labelledby="gigs-list-title">
          <thead>
            <tr>
              <th scope="col">Gig</th>
              <th scope="col">Venue</th>
              <th scope="col">Date</th>
              <th scope="col">Time</th>
              <th scope="col">Category</th>
            </tr>
          </thead>
          <tbody>
            {gigs.map((gig) => (
              <tr key={gig.id}>
                <th scope="row">
                  <Link to={`/gigs/${gig.id}`}>{gig.gigName}</Link>
                </th>
                <td>{gig.venue}</td>
                <td>{gig.date}</td>
                <td>{gig.time}</td>
                <td>{gig.category}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
