import "../UsersList/UsersList.scss";
import "./GigsList.scss";
import { useState } from "react";
import { readGenres } from "../MusicianGenres/MusicianGenres";
import { Link } from "react-router-dom";

const emptyFilters = {
  instrument: "",
  genre: "",
  date: "",
  pay: "",
  status: "open",
};

export function sortGigs(gigs, today = localDate()) {
  const dateTime = (gig) => `${gig.date}T${gig.time || "00:00"}`;
  return [...gigs].sort((a, b) => {
    const aUpcoming = a.date >= today;
    const bUpcoming = b.date >= today;
    if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
    return aUpcoming
      ? dateTime(a).localeCompare(dateTime(b))
      : dateTime(b).localeCompare(dateTime(a));
  });
}

function localDate() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

export function filterGigs(
  gigs,
  { instrument, genre, date, pay, status = "open" },
) {
  const instrumentQuery = instrument.trim().toLowerCase();
  return gigs.filter(
    (gig) =>
      (status === "all" || (gig.availability_status || "open") === status) &&
      (!instrumentQuery ||
        (gig.instrument_needed || "")
          .toLowerCase()
          .includes(instrumentQuery)) &&
      (!genre || readGenres(gig.poster_genres).includes(genre)) &&
      (!date || gig.date === date) &&
      (pay === "" ||
        (gig.pay_cad != null && Number(gig.pay_cad) >= Number(pay))),
  );
}

export default function GigsList({ gigs }) {
  const [filters, setFilters] = useState(emptyFilters);
  const genres = [
    ...new Set(gigs.flatMap((gig) => readGenres(gig.poster_genres))),
  ].sort();
  const visibleGigs = sortGigs(filterGigs(gigs, filters));
  const updateFilter = (event) => {
    const { name, value } = event.target;
    setFilters((previous) => ({ ...previous, [name]: value }));
  };

  return (
    <section className="list" aria-labelledby="gigs-list-title">
      <h2 className="list__header" id="gigs-list-title">
        Gigs List
      </h2>

      <fieldset className="gig-filters">
        <legend>Filter gigs</legend>
        <label>
          Instrument needed
          <input
            name="instrument"
            value={filters.instrument}
            onChange={updateFilter}
          />
        </label>
        <label>
          Poster’s music genre
          <select name="genre" value={filters.genre} onChange={updateFilter}>
            <option value="">All genres</option>
            {genres.map((genre) => (
              <option key={genre}>{genre}</option>
            ))}
          </select>
        </label>
        <label>
          Gig date
          <input
            type="date"
            name="date"
            value={filters.date}
            onChange={updateFilter}
          />
        </label>
        <label>
          Minimum pay (CAD)
          <input
            type="number"
            min="0"
            step="0.01"
            name="pay"
            value={filters.pay}
            onChange={updateFilter}
          />
        </label>
        <label>
          Status
          <select name="status" value={filters.status} onChange={updateFilter}>
            <option value="open">Open gigs</option>
            <option value="filled">Filled gigs</option>
            <option value="all">All gigs</option>
          </select>
        </label>
        <button type="button" onClick={() => setFilters(emptyFilters)}>
          Clear filters
        </button>
      </fieldset>
      <p role="status">
        {visibleGigs.length === 0
          ? "No gigs match these filters."
          : `${visibleGigs.length} ${visibleGigs.length === 1 ? "gig" : "gigs"}`}
      </p>
      <div className="list__container">
        <table className="list__table" aria-labelledby="gigs-list-title">
          <thead>
            <tr>
              <th scope="col">Gig</th>
              <th scope="col">Venue</th>
              <th scope="col">Date</th>
              <th scope="col">Time</th>
              <th scope="col">Category</th>
              <th scope="col">Instrument</th>
              <th scope="col">Pay (CAD)</th>
              <th scope="col">Map</th>
            </tr>
          </thead>
          <tbody>
            {visibleGigs.map((gig) => (
              <tr key={gig.id}>
                <th scope="row">
                  <Link to={`/gigs/${gig.id}`}>{gig.gigName}</Link>
                </th>
                <td>{gig.venue}</td>
                <td>{gig.date}</td>
                <td>{gig.time}</td>
                <td>{gig.category}</td>
                <td>{gig.instrument_needed || "—"}</td>
                <td>
                  {gig.pay_cad == null ? "—" : Number(gig.pay_cad).toFixed(2)}
                </td>
                <td>
                  {gig.latitude != null && gig.longitude != null ? (
                    <Link
                      to={`/map?gig=${gig.id}`}
                      aria-label={`Show ${gig.gigName} on map`}>
                      Show pin
                    </Link>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
