const form = document.getElementById("student-form");
const list = document.getElementById("student-list");
const empty = document.getElementById("empty");
const message = document.getElementById("message");

function show(text, type) {
  message.textContent = text;
  message.className = type || "";
}

function render(students) {
  list.innerHTML = "";
  empty.hidden = students.length > 0;
  students.forEach((s) => {
    const li = document.createElement("li");
    const info = document.createElement("div");
    const name = document.createElement("strong");
    const email = document.createElement("span");
    name.textContent = s.name;
    email.textContent = s.email;
    info.append(name, email);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "remove";
    btn.textContent = "Remove";
    btn.setAttribute("aria-label", "Remove " + s.name);
    btn.addEventListener("click", async () => {
      await fetch("/api/students/" + s.id, { method: "DELETE" });
      show("Student removed.", "ok");
      load();
    });

    li.append(info, btn);
    list.append(li);
  });
}

async function load() {
  try {
    const res = await fetch("/api/students");
    render(await res.json());
  } catch {
    show("Cannot reach the server. Check that the backend is running.", "error");
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const body = {
    name: form.name.value,
    email: form.email.value,
  };
  try {
    const res = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) return show(data.error, "error");
    form.reset();
    show("Student added.", "ok");
    load();
  } catch {
    show("Cannot reach the server. Check that the backend is running.", "error");
  }
});

load();
