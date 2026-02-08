const fs = require("fs/promises");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "db.json");

async function readDB() {
  const raw = await fs.readFile(DB_PATH, "utf-8");
  const data = JSON.parse(raw || "{}");
  if (!data.tickets) data.tickets = [];
  return data;
}

async function writeDB(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

function toIntId(id) {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

async function getAllTickets() {
  const db = await readDB();
  return db.tickets;
}

async function getTicketById(id) {
  const db = await readDB();
  return db.tickets.find((t) => t.id === id) || null;
}

async function createTicket({ title, description, priority, user }) {
  const db = await readDB();

  const nextId =
    db.tickets.length === 0 ? 1 : Math.max(...db.tickets.map((t) => t.id)) + 1;

  const ticket = {
    id: nextId,
    title: String(title).trim(),
    description: String(description).trim(),
    priority: String(priority).trim(),
    user: String(user).trim(),
    status: "pending", // default status
    createdAt: new Date().toISOString(),
  };

  db.tickets.push(ticket);
  await writeDB(db);

  return ticket;
}

async function updateTicket(id, patch) {
  const db = await readDB();
  const idx = db.tickets.findIndex((t) => t.id === id);
  if (idx === -1) return null;

  const old = db.tickets[idx];

  // only allow update of title, description, priority
  const updated = {
    ...old,
    ...(patch.title !== undefined ? { title: String(patch.title).trim() } : {}),
    ...(patch.description !== undefined
      ? { description: String(patch.description).trim() }
      : {}),
    ...(patch.priority !== undefined
      ? { priority: String(patch.priority).trim() }
      : {}),
    updatedAt: new Date().toISOString(),
  };

  db.tickets[idx] = updated;
  await writeDB(db);

  return updated;
}

async function deleteTicket(id) {
  const db = await readDB();
  const idx = db.tickets.findIndex((t) => t.id === id);
  if (idx === -1) return null;

  const removed = db.tickets.splice(idx, 1)[0];
  await writeDB(db);

  return removed;
}

async function resolveTicket(id) {
  const db = await readDB();
  const idx = db.tickets.findIndex((t) => t.id === id);
  if (idx === -1) return null;

  const ticket = db.tickets[idx];

  // if already resolved, keep it idempotent
  if (ticket.status === "resolved") {
    return { alreadyResolved: true, ticket };
  }

  const updated = {
    ...ticket,
    status: "resolved",
    resolvedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.tickets[idx] = updated;
  await writeDB(db);

  return { alreadyResolved: false, ticket: updated };
}

module.exports = {
  toIntId,
  getAllTickets,
  getTicketById,
  createTicket,
  updateTicket,
  deleteTicket,
  resolveTicket,
};
