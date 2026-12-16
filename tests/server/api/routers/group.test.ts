import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "@tests/support/test-app";

const ana = { name: "Ana Santos", imageUrl: "https://img.clerk.com/ana" };

describe("Getting started with Groups", () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await createTestApp({ user_ana: ana });
  });

  beforeEach(async () => {
    await app.reset();
  });

  it("lets a signed-in person create a Group and find it in their list as its Owner", async () => {
    const asAna = app.callerFor("user_ana");

    const created = await asAna.group.create({ name: "Catan Sundays" });

    expect(await asAna.group.listMine()).toEqual([
      { id: created.id, name: "Catan Sundays", isOwner: true },
    ]);
  });

  it("keeps someone who is not signed in from creating or listing Groups", async () => {
    const anonymous = app.anonymousCaller();

    await expect(
      anonymous.group.create({ name: "Catan Sundays" }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.group.listMine()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("lets a person keep several Groups, and shows each person only their own", async () => {
    const asAna = app.callerFor("user_ana");
    const asBen = app.callerFor("user_ben");

    const sundays = await asAna.group.create({ name: "Catan Sundays" });
    const work = await asAna.group.create({ name: "Office Catan" });
    const bens = await asBen.group.create({ name: "Ben's Table" });

    expect(await asAna.group.listMine()).toEqual([
      { id: sundays.id, name: "Catan Sundays", isOwner: true },
      { id: work.id, name: "Office Catan", isOwner: true },
    ]);
    expect(await asBen.group.listMine()).toEqual([
      { id: bens.id, name: "Ben's Table", isOwner: true },
    ]);
  });

  it("shows a Group's Members with their Profile name and picture, only to its Members", async () => {
    const asAna = app.callerFor("user_ana");
    const sundays = await asAna.group.create({ name: "Catan Sundays" });

    expect(await asAna.group.get({ groupId: sundays.id })).toMatchObject({
      name: "Catan Sundays",
      isOwner: true,
      players: [{ name: "Ana Santos", imageUrl: ana.imageUrl, role: "owner" }],
    });
    await expect(
      app.callerFor("user_ben").group.get({ groupId: sundays.id }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
