const knex =
  process.env.NODE_ENV === "production"
    ? require("knex")(require("../knexfile").production)
    : require("knex")(require("../knexfile").development);

class User {
  constructor(name, address, city, country, phone, email, instrument, bio) {
    this.name = name;
    this.address = address;
    this.city = city;
    this.country = country;
    this.phone = phone;
    this.email = email;
    this.instrument = instrument;
    this.bio = bio;
  }
}

const getAllUsers = async () => {
  try {
    const data = await knex.select("*").from("users");
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

const getAllGigs = async () => {
  try {
    const data = await knex.select("*").from("gigs");
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

const add = async (obj) => {
  try {
    const user = new User(
      obj.name,
      obj.address,
      obj.city,
      obj.country,
      obj.phone,
      obj.email,
      obj.instrument,
      obj.bio,
    );
    user.profile_photo_url = obj.profile_photo_url ?? null;
    user.music_genres = obj.music_genres ?? null;
    const data = await knex("users").insert(user);
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

const getOneById = async (id) => {
  try {
    const data = await knex.select("*").where("id", id).from("users");
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

const remove = async (userID) => {
  try {
    const data = await knex("users").where("userID", userID).del();
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

const removeUserWithGigs = async (id, userID) => {
  try {
    const data = await knex("users").where("id", id).del();
    const gigData = await knex("gigs").where("userID", userID).del();
    let returnData = [data, gigData];
    return returnData;
  } catch (error) {
    console.log(error);
    return error;
  }
};

const update = (id, data) => knex("users").where("id", id).update(data);

// Foreign keys use ON DELETE CASCADE, so this also removes the user's gigs,
// responses on those gigs, and responses they sent, all in one statement.
const removeAccount = (id) => knex("users").where("id", id).del();

module.exports = {
  getAllUsers,
  getAllGigs,
  add,
  getOneById,
  remove,
  removeUserWithGigs,
  removeAccount,
  update,
};
