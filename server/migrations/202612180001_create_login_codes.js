exports.up = function (knex) {
  return knex.schema.createTable("login_codes", (table) => {
    table.increments("id");
    table.string("email", 254).notNullable().index();
    table.string("code_hash", 64).notNullable();
    table.dateTime("expires_at").notNullable();
    table.integer("attempts").unsigned().notNullable().defaultTo(0);
    table.dateTime("consumed_at").nullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable("login_codes");
};
