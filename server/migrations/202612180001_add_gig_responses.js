exports.up = (knex) =>
  knex.schema.createTable("gig_responses", (table) => {
    table.increments("id");
    table.integer("gig_id").unsigned().notNullable()
      .references("id").inTable("gigs").onDelete("CASCADE");
    table.integer("applicant_id").unsigned().notNullable()
      .references("id").inTable("users").onDelete("CASCADE");
    table.string("note", 500).notNullable();
    table.string("demo_url", 2048).nullable();
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    table.unique(["gig_id", "applicant_id"]);
  });

exports.down = (knex) => knex.schema.dropTable("gig_responses");
