const assert = require("node:assert/strict");
const { test } = require("node:test");

process.env.NODE_ENV = "test";

const { Event } = require("../src/models");
const eventService = require("../src/services/eventService");

test("gemeinsame freie Zeit wird korrekt geschnitten", async () => {
  const originalFindAll = Event.findAll;

  Event.findAll = async () => [
    {
      creatorId: 1,
      startTime: new Date("2026-12-06T12:00:00Z"),
      endTime: new Date("2026-12-06T17:00:00Z")
    },
    {
      creatorId: 2,
      startTime: new Date("2026-12-06T14:00:00Z"),
      endTime: new Date("2026-12-06T19:00:00Z")
    }
  ];

  try {
    const result = await eventService.findCommonAvailability({
      userIds: [1, 2],
      from: "2026-12-06T00:00:00Z",
      to: "2026-12-07T00:00:00Z"
    });

    assert.deepEqual(result, [
      {
        startTime: "2026-12-06T14:00:00.000Z",
        endTime: "2026-12-06T17:00:00.000Z"
      }
    ]);
  } finally {
    Event.findAll = originalFindAll;
  }
});
