const express = require("express");

const app = express();
app.use(express.json());

// In-memory storage (resets when the server restarts)
const students = [];
let nextId = 1;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.get("/api/students", (req, res) => res.json(students));

app.post("/api/students", (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();

  if (!name) return res.status(400).json({ error: "Name is required." });
  if (!EMAIL_PATTERN.test(email))
    return res.status(400).json({ error: "Enter a valid email address." });
  if (students.some((s) => s.email === email))
    return res.status(409).json({ error: "This email is already registered." });

  const student = { id: nextId++, name, email };
  students.push(student);
  res.status(201).json(student);
});

app.delete("/api/students/:id", (req, res) => {
  const index = students.findIndex((s) => s.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Student not found." });
  students.splice(index, 1);
  res.status(204).end();
});

module.exports = app;

if (require.main === module) {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Backend running on port ${port}`));
}
