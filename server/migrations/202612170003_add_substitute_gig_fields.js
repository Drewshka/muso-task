exports.up = function (knex) {
  return knex.schema.alterTable("gigs", (table) => {
    table.string("posting_type", 20).notNullable().defaultTo("general");
    table.string("instrument_needed", 80).nullable();
    table.decimal("pay_cad", 8, 2).nullable();
  });
};

exports.down = function (knex) {
  return knex.schema.alterTable("gigs", (table) => {
    table.dropColumns("posting_type", "instrument_needed", "pay_cad");
  });
};
