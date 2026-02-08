const fs = require("fs/promises");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "db.json");

async function readDB() {
  const raw = await fs.readFile(DB_PATH, "utf-8");
  const data = JSON.parse(raw || "{}");
  if (!data.todos) data.todos = [];
  return data;
}

async function writeDB(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

function toIntId(id) {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

async function getAllTodos() {
  const db = await readDB();
  return db.todos;
}

async function getTodoById(id) {
  const db = await readDB();
  return db.todos.find((t) => t.id === id) || null;
}

async function createTodo({ title, completed }) {
  const db = await readDB();

  const nextId =
    db.todos.length === 0 ? 1 : Math.max(...db.todos.map((t) => t.id)) + 1;

  const newTodo = {
    id: nextId,
    title,
    completed: Boolean(completed),
    createdAt: new Date().toISOString(),
  };

  db.todos.push(newTodo);
  await writeDB(db);

  return newTodo;
}

async function updateTodo(id, patch) {
  const db = await readDB();
  const index = db.todos.findIndex((t) => t.id === id);
  if (index === -1) return null;

  const old = db.todos[index];

  // only allow updating known fields
  const updated = {
    ...old,
    ...(patch.title !== undefined ? { title: patch.title } : {}),
    ...(patch.completed !== undefined ? { completed: Boolean(patch.completed) } : {}),
    updatedAt: new Date().toISOString(),
  };

  db.todos[index] = updated;
  await writeDB(db);

  return updated;
}

async function deleteTodo(id) {
  const db = await readDB();
  const index = db.todos.findIndex((t) => t.id === id);
  if (index === -1) return null;

  const removed = db.todos.splice(index, 1)[0];
  await writeDB(db);

  return removed;
}

async function searchTodos(query) {
  const db = await readDB();
  const q = (query || "").trim().toLowerCase();

  if (!q) return [];

  // partial match anywhere in the title
  return db.todos.filter((t) => (t.title || "").toLowerCase().includes(q));
}

module.exports = {
  toIntId,
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
  searchTodos,
};
