"use strict";

const { Op, QueryTypes } = require("sequelize");

const seedEventTitles = [
  "Gemeinsamer Spieleabend",
  "Freier Nachmittag von Priska",
  "Freier Nachmittag von Joel",
  "Arzttermin",
  "Gemeinsames Abendessen"
];

module.exports = {
  async up(queryInterface) {
    const users = await queryInterface.sequelize.query(
      "SELECT id, username FROM users WHERE username IN (:usernames)",
      {
        replacements: { usernames: ["priska", "joel", "mia", "noah", "lea"] },
        type: QueryTypes.SELECT
      }
    );
    const groups = await queryInterface.sequelize.query(
      "SELECT id, name FROM friend_groups WHERE name IN (:names)",
      {
        replacements: { names: ["Freizeitcrew", "Spieleabend"] },
        type: QueryTypes.SELECT
      }
    );
    const userId = Object.fromEntries(users.map((user) => [user.username, user.id]));
    const groupId = Object.fromEntries(groups.map((group) => [group.name, group.id]));
    const now = new Date();

    await queryInterface.bulkInsert("events", [
      {
        title: "Gemeinsamer Spieleabend",
        description: "Brettspiele und Snacks. Eine Begleitperson ist erlaubt.",
        location: "Bei Noah",
        start_time: new Date("2026-12-05T18:30:00+01:00"),
        end_time: new Date("2026-12-05T23:00:00+01:00"),
        event_type: "appointment",
        visibility: "group",
        creator_id: userId.noah,
        group_id: groupId.Spieleabend,
        allow_plus_one: true,
        max_participants: 8,
        registration_deadline: new Date("2026-12-04T18:00:00+01:00"),
        created_at: now,
        updated_at: now
      },
      {
        title: "Freier Nachmittag von Priska",
        description: "Spontan Zeit für Kaffee oder einen Spaziergang.",
        location: null,
        start_time: new Date("2026-12-06T13:00:00+01:00"),
        end_time: new Date("2026-12-06T18:00:00+01:00"),
        event_type: "availability",
        visibility: "group",
        creator_id: userId.priska,
        group_id: groupId.Freizeitcrew,
        allow_plus_one: false,
        max_participants: null,
        registration_deadline: null,
        created_at: now,
        updated_at: now
      },
      {
        title: "Freier Nachmittag von Joel",
        description: "Offenes Zeitfenster für spontane Pläne.",
        location: null,
        start_time: new Date("2026-12-06T15:00:00+01:00"),
        end_time: new Date("2026-12-06T20:00:00+01:00"),
        event_type: "availability",
        visibility: "group",
        creator_id: userId.joel,
        group_id: groupId.Freizeitcrew,
        allow_plus_one: false,
        max_participants: null,
        registration_deadline: null,
        created_at: now,
        updated_at: now
      },
      {
        title: "Arzttermin",
        description: "Persönlicher und nur privat sichtbarer Termin.",
        location: "Arztpraxis",
        start_time: new Date("2026-12-07T09:00:00+01:00"),
        end_time: new Date("2026-12-07T10:00:00+01:00"),
        event_type: "appointment",
        visibility: "private",
        creator_id: userId.mia,
        group_id: null,
        allow_plus_one: false,
        max_participants: 1,
        registration_deadline: null,
        created_at: now,
        updated_at: now
      },
      {
        title: "Gemeinsames Abendessen",
        description: "Ein direkt mit ausgewählten Personen geteilter Termin.",
        location: "Restaurant Bahnhof",
        start_time: new Date("2026-12-10T19:00:00+01:00"),
        end_time: new Date("2026-12-10T21:30:00+01:00"),
        event_type: "appointment",
        visibility: "shared",
        creator_id: userId.lea,
        group_id: null,
        allow_plus_one: true,
        max_participants: 6,
        registration_deadline: new Date("2026-12-09T12:00:00+01:00"),
        created_at: now,
        updated_at: now
      }
    ]);

    const events = await queryInterface.sequelize.query(
      "SELECT id, title FROM events WHERE title IN (:titles)",
      {
        replacements: { titles: seedEventTitles },
        type: QueryTypes.SELECT
      }
    );
    const eventId = Object.fromEntries(events.map((event) => [event.title, event.id]));

    await queryInterface.bulkInsert("event_participants", [
      {
        user_id: userId.priska,
        event_id: eventId["Gemeinsamer Spieleabend"],
        status: "accepted",
        responded_at: now,
        invited_by_user_id: userId.noah,
        plus_one_name: "Alex"
      },
      {
        user_id: userId.joel,
        event_id: eventId["Gemeinsamer Spieleabend"],
        status: "interested",
        responded_at: now,
        invited_by_user_id: userId.noah,
        plus_one_name: null
      },
      {
        user_id: userId.mia,
        event_id: eventId["Gemeinsamer Spieleabend"],
        status: "invited",
        responded_at: null,
        invited_by_user_id: userId.noah,
        plus_one_name: null
      },
      {
        user_id: userId.noah,
        event_id: eventId["Gemeinsames Abendessen"],
        status: "accepted",
        responded_at: now,
        invited_by_user_id: userId.lea,
        plus_one_name: null
      },
      {
        user_id: userId.priska,
        event_id: eventId["Gemeinsames Abendessen"],
        status: "declined",
        responded_at: now,
        invited_by_user_id: userId.lea,
        plus_one_name: null
      }
    ]);
  },

  async down(queryInterface) {
    const events = await queryInterface.sequelize.query(
      "SELECT id FROM events WHERE title IN (:titles)",
      {
        replacements: { titles: seedEventTitles },
        type: QueryTypes.SELECT
      }
    );
    const eventIds = events.map((event) => event.id);

    if (eventIds.length) {
      await queryInterface.bulkDelete("event_participants", {
        event_id: { [Op.in]: eventIds }
      });
      await queryInterface.bulkDelete("events", {
        id: { [Op.in]: eventIds }
      });
    }
  }
};
