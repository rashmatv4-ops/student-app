const { test } = require("node:test");
const assert = require("node:assert");
const app = require("./server");

test("add and list a student", async () => {
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}/api/students`;

  const created = await fetch(base, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Asha Nair", email: "asha@example.com" }),
  });
  assert.strictEqual(created.status, 201);

  const list = await (await fetch(base)).json();
  assert.strictEqual(list.length, 1);
  assert.strictEqual(list[0].email, "asha@example.com");

  const bad = await fetch(base, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "No Email", email: "oops" }),
  });
  assert.strictEqual(bad.status, 400);

  server.close();
});
