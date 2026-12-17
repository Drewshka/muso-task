exports.up = function (knex) {
  return knex.schema.alterTable("gigs", (table) => {
    table.decimal("latitude", 9, 6).nullable();
    table.decimal("longitude", 9, 6).nullable();
  });
};

exports.down = function (knex) {
  return knex.schema.alterTable("gigs", (table) => {
    table.dropColumn("latitude");
    table.dropColumn("longitude");
  });
};
