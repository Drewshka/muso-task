const genreOptions = [
  "Acoustic",
  "Alternative",
  "Blues",
  "Classical",
  "Country",
  "Electronic",
  "Folk",
  "Funk",
  "Gospel",
  "Hip Hop",
  "Jazz",
  "Latin",
  "Metal",
  "Pop",
  "R&B",
  "Reggae",
  "Rock",
  "Soul",
];

export function readGenres(value) {
  try {
    const genres = typeof value === "string" ? JSON.parse(value) : value;
    return Array.isArray(genres) ? genres : [];
  } catch {
    return [];
  }
}

export default function MusicianGenres({ selected, onChange }) {
  return (
    <fieldset className="musician-genres">
      <legend>Music genres</legend>
      <p aria-live="polite">{selected.length} of 4 selected</p>
      <div className="musician-genres__options">
        {genreOptions.map((genre) => {
          const active = selected.includes(genre);

          return (
            <button
              key={genre}
              className="musician-chip"
              type="button"
              aria-pressed={active}
              disabled={!active && selected.length >= 4}
              onClick={() =>
                onChange(
                  active
                    ? selected.filter((item) => item !== genre)
                    : [...selected, genre],
                )
              }>
              {genre}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
