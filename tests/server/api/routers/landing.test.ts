import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "@tests/support/test-app";

describe("Landing in a Group after signing in", () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await createTestApp();
  });

  beforeEach(async () => {
    await app.reset();
  });

  it("gives a person signing in for the first time a Group named Sunday Catan, with them as its Owner, and lands them in it", async () => {
    const asAna = app.callerFor("user_ana");

    const landing = await asAna.group.land();

    expect(await asAna.group.listMine()).toEqual([
      { id: landing.groupId, name: "Sunday Catan", isOwner: true },
    ]);
  });

  it("lands a returning person on the Group they last visited, without giving them another Group", async () => {
    const asAna = app.callerFor("user_ana");
    const sundays = await asAna.group.land();
    const office = await asAna.group.create({ name: "Office Catan" });

    await asAna.group.visit({ groupId: office.id });
    expect(await asAna.group.land()).toEqual({ groupId: office.id });

    await asAna.group.visit({ groupId: sundays.groupId });
    expect(await asAna.group.land()).toEqual({ groupId: sundays.groupId });

    expect(await asAna.group.listMine()).toHaveLength(2);
  });

  it("gives the Sunday Catan Group even to a person whose first stop is a Group they already belong to", async () => {
    const asBen = app.callerFor("user_ben");
    const office = await asBen.group.create({ name: "Office Catan" });

    await asBen.group.visit({ groupId: office.id });

    const groups = await asBen.group.listMine();
    expect(groups.map(({ name, isOwner }) => ({ name, isOwner }))).toEqual([
      { name: "Office Catan", isOwner: true },
      { name: "Sunday Catan", isOwner: true },
    ]);
    expect(await asBen.group.land()).toEqual({ groupId: office.id });
    expect(await asBen.group.listMine()).toHaveLength(2);
  });
});
