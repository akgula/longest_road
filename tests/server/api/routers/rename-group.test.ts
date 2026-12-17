import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "@tests/support/test-app";

const profile = (name: string) => ({
  name,
  imageUrl: `https://img.clerk.com/${name.toLowerCase()}`,
});

describe("Renaming a Group", () => {
  let app: TestApp;
  let groupId: string;

  beforeAll(async () => {
    app = await createTestApp({
      user_ana: profile("Ana"),
      user_ben: profile("Ben"),
      user_cem: profile("Cem"),
      user_dan: profile("Dan"),
    });
  });

  beforeEach(async () => {
    await app.reset();
    const created = await app
      .callerFor("user_ana")
      .group.create({ name: "Catan Sundays" });
    groupId = created.id;
    await app.addMember(groupId, { userId: "user_ben", role: "admin" });
    await app.addMember(groupId, { userId: "user_cem", role: "member" });
  });

  async function groupNameSeenBy(userId: string) {
    const groups = await app.callerFor(userId).group.listMine();
    return groups.find((group) => group.id === groupId)?.name;
  }

  it("lets the Owner rename the Group for everyone in it", async () => {
    await app
      .callerFor("user_ana")
      .group.rename({ groupId, name: "Tuesday Catan" });

    expect(await groupNameSeenBy("user_ana")).toBe("Tuesday Catan");
    expect(await groupNameSeenBy("user_cem")).toBe("Tuesday Catan");
  });

  it("lets an Admin who isn't the Owner rename the Group", async () => {
    await app
      .callerFor("user_ben")
      .group.rename({ groupId, name: "Ben's Table" });

    expect(await groupNameSeenBy("user_ana")).toBe("Ben's Table");
  });

  it("keeps Members who aren't Admins, and people outside the Group, from renaming it", async () => {
    await expect(
      app.callerFor("user_cem").group.rename({ groupId, name: "Cem's Table" }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(
      app.callerFor("user_dan").group.rename({ groupId, name: "Dan's Table" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });

    expect(await groupNameSeenBy("user_ana")).toBe("Catan Sundays");
  });

  it("tells Admins, and only Admins, that they may rename the Group", async () => {
    const canRename = async (userId: string) =>
      (await app.callerFor(userId).group.get({ groupId })).canRename;

    expect(await canRename("user_ana")).toBe(true);
    expect(await canRename("user_ben")).toBe(true);
    expect(await canRename("user_cem")).toBe(false);
  });

  it("trims the new name and requires it to be 1 to 40 characters", async () => {
    const asAna = app.callerFor("user_ana");

    await expect(
      asAna.group.rename({ groupId, name: "   " }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(
      asAna.group.rename({ groupId, name: "x".repeat(41) }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(await groupNameSeenBy("user_ana")).toBe("Catan Sundays");

    await asAna.group.rename({ groupId, name: `  ${"x".repeat(40)}  ` });
    expect(await groupNameSeenBy("user_ana")).toBe("x".repeat(40));
  });
});
