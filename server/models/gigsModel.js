const knex =
  process.env.NODE_ENV === "production"
    ? require("knex")(require("../knexfile").production)
    : require("knex")(require("../knexfile").development);

class SingleGig {
  constructor(
    userID,
    gigName,
    description,
    category,
    venue,
    address,
    date,
    time,
    latitude,
    longitude,
  ) {
    this.userID = userID;
    this.gigName = gigName;
    this.description = description;
    this.category = category;
    this.venue = venue;
    this.address = address;
    this.date = date;
    this.time = time;
    this.latitude = latitude ?? null;
    this.longitude = longitude ?? null;
  }
}

//* get with user info
const getAll = async () => {
  try {
    const data = await knex
      .select([
        "gigs.*",
        "users.name",
        "users.email",
        "users.music_genres as poster_genres",
      ])
      .from("gigs")
      .innerJoin("users", "users.id", "gigs.userID");

    console.log(data);

    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

const add = async (obj) => {
  try {
    const gig = new SingleGig(
      obj.userID,
      obj.gigName,
      obj.description,
      obj.category,
      obj.venue,
      obj.address,
      obj.date,
      obj.time,
      obj.latitude,
      obj.longitude,
    );
    gig.posting_type = obj.posting_type ?? "general";
    gig.instrument_needed = obj.instrument_needed ?? null;
    gig.pay_cad = obj.pay_cad ?? null;

    const data = await knex("gigs").insert(gig);
    console.log(data);

    return data;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

//* get with user info
const getOneById = async (id) => {
  try {
    const data = await knex
      .select(["gigs.*", "users.name", "users.email"])
      .from("gigs")
      .innerJoin("users", "users.id", "gigs.userID")
      .where("gigs.id", id);

    console.log(data);

    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

const getGigsByUser = async (userID) => {
  try {
    const data = await knex.select("*").where("userID", userID).from("gigs");
    console.log(data);
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

const remove = (id, ownerId) =>
  knex("gigs").where({ id, userID: ownerId }).del();

const update = (id, ownerId, data) =>
  knex("gigs").where({ id, userID: ownerId }).update(data);

const findLocations = (query) => {
  const pattern = `%${query}%`;
  return knex("gigs")
    .distinct("venue", "address", "latitude", "longitude")
    .whereNotNull("latitude")
    .whereNotNull("longitude")
    .andWhere(function () {
      this.where("venue", "like", pattern).orWhere("address", "like", pattern);
    })
    .orderBy("venue")
    .limit(5);
};

const setAvailability = (id, ownerId, status) =>
  knex("gigs")
    .where({ id, userID: ownerId })
    .update({ availability_status: status });

const addResponse = (gigId, applicantId, note, demoUrl) =>
  knex.transaction(async (trx) => {
    const gig = await trx("gigs").where({ id: gigId }).forUpdate().first();
    if (!gig) return { status: 404, message: "Gig not found." };
    if (Number(gig.userID) === applicantId) {
      return { status: 403, message: "You cannot respond to your own gig." };
    }
    if (gig.availability_status !== "open") {
      return { status: 409, message: "This gig is already filled." };
    }
    const applicant = await trx("users").where({ id: applicantId }).first("id");
    if (!applicant) return { status: 403, message: "Local profile not found." };

    await trx("gig_responses").insert({
      gig_id: gigId,
      applicant_id: applicantId,
      note,
      demo_url: demoUrl,
    });
    return { status: 201, message: "Response sent." };
  });

const listResponses = (gigId, ownerId) =>
  knex.transaction(async (trx) => {
    const gig = await trx("gigs").where({ id: gigId, userID: ownerId }).forUpdate().first("id");
    if (!gig) return null;
    return trx("gig_responses")
      .join("users", "users.id", "gig_responses.applicant_id")
      .where("gig_responses.gig_id", gigId)
      .select("gig_responses.id", "users.name", "gig_responses.note", "gig_responses.demo_url")
      .orderBy("gig_responses.id", "desc");
  });

module.exports = {
  addResponse,
  listResponses,
  findLocations,
  getAll,
  add,
  getOneById,
  remove,
  update,
  getGigsByUser,
  setAvailability,
};
