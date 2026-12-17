const https = require("https");
const { findLocations } = require("../models/gigsModel");

function searchGeoapify(query, apiKey) {
  const url = new URL("https://api.geoapify.com/v1/geocode/autocomplete");
  url.search = new URLSearchParams({
    text: query,
    filter: "countrycode:ca",
    bias: "proximity:-79.3832,43.6532",
    limit: "5",
    format: "json",
    apiKey,
  });

  return new Promise((resolve, reject) => {
    const request = https.get(url, (response) => {
      response.setEncoding("utf8");
      let body = "";
      response.on("data", (chunk) => { body += chunk; });
      response.on("error", reject);
      response.on("end", () => {
        if (response.statusCode !== 200) {
          reject(new Error("Location provider unavailable"));
          return;
        }
        try {
          resolve(JSON.parse(body).results.map((place) => ({
            venue: place.name || "",
            address: place.formatted,
            latitude: place.lat,
            longitude: place.lon,
          })).filter((place) => place.address &&
            Number.isFinite(place.latitude) && Number.isFinite(place.longitude)));
        } catch (error) {
          reject(error);
        }
      });
    });
    request.setTimeout(3000, () => request.destroy(new Error("Location lookup timed out")));
    request.on("error", reject);
  });
}

module.exports = async function listLocations(req, res, next) {
  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (query.length < 3 || query.length > 150) {
    return res.status(400).json({ message: "Enter 3 to 150 characters." });
  }

  try {
    const saved = (await findLocations(query)).map((place) => ({
      ...place,
      latitude: Number(place.latitude),
      longitude: Number(place.longitude),
    }));
    const apiKey = process.env.GEOAPIFY_API_KEY;
    if (!apiKey || saved.length > 0) return res.json({ results: saved });

    try {
      return res.json({ results: await searchGeoapify(query, apiKey) });
    } catch {
      return res.json({ results: saved, externalUnavailable: true });
    }
  } catch (error) {
    return next(error);
  }
};
