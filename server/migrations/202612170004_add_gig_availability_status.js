exports.up = function (knex) {
  return knex.schema.alterTable("gigs", (table) => {
    table.string("availability_status", 12).notNullable().defaultTo("open");
  });
};

exports.down = function (knex) {
  return knex.schema.alterTable("gigs", (table) => {
    table.dropColumn("availability_status");
  });
};
