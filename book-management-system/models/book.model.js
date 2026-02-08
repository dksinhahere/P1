const fs = require("fs/promises");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "db.json");

async function readDB() {
  const raw = await fs.readFile(DB_PATH, "utf-8");
  const data = JSON.parse(raw || "{}");
  if (!data.books) data.books = [];
  return data;
}

async function writeDB(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

function toIntId(id) {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

async function getAllBooks() {
  const db = await readDB();
  return db.books;
}

async function getBookById(id) {
  const db = await readDB();
  return db.books.find((b) => b.id === id) || null;
}

async function createBook({ title, author, genre, publishedYear }) {
  const db = await readDB();

  const nextId =
    db.books.length === 0 ? 1 : Math.max(...db.books.map((b) => b.id)) + 1;

  const book = {
    id: nextId,
    title: String(title).trim(),
    author: String(author).trim(),
    genre: String(genre).trim(),
    publishedYear: Number(publishedYear),
    status: "available",
    borrowedBy: null,
    borrowedDate: null,
    createdAt: new Date().toISOString(),
  };

  db.books.push(book);
  await writeDB(db);
  return book;
}

async function updateBook(id, patch) {
  const db = await readDB();
  const idx = db.books.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  const old = db.books[idx];

  const updated = {
    ...old,
    ...(patch.title !== undefined ? { title: String(patch.title).trim() } : {}),
    ...(patch.author !== undefined ? { author: String(patch.author).trim() } : {}),
    ...(patch.genre !== undefined ? { genre: String(patch.genre).trim() } : {}),
    ...(patch.publishedYear !== undefined
      ? { publishedYear: Number(patch.publishedYear) }
      : {}),
    updatedAt: new Date().toISOString(),
  };

  db.books[idx] = updated;
  await writeDB(db);
  return updated;
}

async function deleteBook(id) {
  const db = await readDB();
  const idx = db.books.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  const removed = db.books.splice(idx, 1)[0];
  await writeDB(db);
  return removed;
}

async function setBookBorrowed(id, readerName) {
  const db = await readDB();
  const idx = db.books.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  const book = db.books[idx];

  if (book.status !== "available") {
    return { error: "Book is not available", book };
  }

  const updated = {
    ...book,
    status: "borrowed",
    borrowedBy: String(readerName).trim(),
    borrowedDate: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.books[idx] = updated;
  await writeDB(db);

  return { error: null, book: updated };
}

async function setBookReturned(id) {
  const db = await readDB();
  const idx = db.books.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  const book = db.books[idx];

  const updated = {
    ...book,
    status: "available",
    borrowedBy: null,
    borrowedDate: null,
    updatedAt: new Date().toISOString(),
  };

  db.books[idx] = updated;
  await writeDB(db);

  return updated;
}

module.exports = {
  toIntId,
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  setBookBorrowed,
  setBookReturned,
};
