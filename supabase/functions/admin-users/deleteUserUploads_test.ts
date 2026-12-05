import { belongsToUser, removeUserUploads } from "./deleteUserUploads.ts";

const user = "dbec94ad-335d-401c-bba8-9d39b93c2cc5";
function assert(value: boolean) { if (!value) throw new Error("Assertion failed"); }

Deno.test("uploads are scoped to an exact user path segment", () => {
  assert(belongsToUser(`certificate/${user}/document.jpeg`, user));
  assert(belongsToUser(`${user}/avatar.png`, user));
  assert(!belongsToUser(`certificate/${user}-other/document.jpeg`, user));
  assert(!belongsToUser("certificate/another-user/document.jpeg", user));
});

Deno.test("removes the user's nested uploads without touching another account", async () => {
  const removed: string[] = [];
  await removeUserUploads({ storage: {
    listBuckets: async () => ({ data: [{ name: "professional-documents" }], error: null }),
    from: () => ({
      list: async (prefix) => ({ data: prefix === "" ? [{ name: "certificate", id: null }] : prefix === "certificate" ? [{ name: user, id: null }, { name: "other", id: null }] : [{ name: "file.jpeg", id: "object" }], error: null }),
      remove: async (paths) => { removed.push(...paths); return { error: null }; },
    }),
  } }, user);
  assert(removed.length === 1);
  assert(removed[0] === `certificate/${user}/file.jpeg`);
});

Deno.test("upload removal failures stop deletion", async () => {
  let failed = false;
  try {
    await removeUserUploads({ storage: {
      listBuckets: async () => ({ data: [{ name: "avatars" }], error: null }),
      from: () => ({
        list: async () => ({ data: [{ name: `${user}/avatar.png`, id: "object" }], error: null }),
        remove: async () => ({ error: { message: "Storage unavailable" } }),
      }),
    } }, user);
  } catch (error) { failed = error instanceof Error && error.message.includes("Storage unavailable"); }
  assert(failed);
});