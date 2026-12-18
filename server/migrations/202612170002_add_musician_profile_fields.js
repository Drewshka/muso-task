exports.up = function (knex) {
  return knex.schema.alterTable("users", (table) => {
    table.string("profile_photo_url", 2048).nullable();
    table.text("music_genres").nullable();
  });
};

exports.down = function (knex) {
  return knex.schema.alterTable("users", (table) => {
    table.dropColumn("profile_photo_url");
    table.dropColumn("music_genres");
  });
};
