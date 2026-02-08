const {
  toIntId,
  getAllBooks,
  createBook,
  updateBook,
  deleteBook,
} = require("../models/book.model");

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function addBook(req, res, next) {
  try {
    const { title, author, genre, publishedYear } = req.body;

    if (!title || !author || !genre || publishedYear === undefined) {
      throw httpError(400, "title, author, genre, publishedYear are required");
    }

    const yearNum = Number(publishedYear);
    if (!Number.isInteger(yearNum) || yearNum < 0) {
      throw httpError(400, "publishedYear must be a valid number");
    }

    const book = await createBook({ title, author, genre, publishedYear: yearNum });
    res.status(201).json({ success: true, data: book });
  } catch (e) {
    next(e);
  }
}

async function listBooks(req, res, next) {
  try {
    const books = await getAllBooks();
    res.json({ success: true, data: books });
  } catch (e) {
    next(e);
  }
}

async function editBook(req, res, next) {
  try {
    const id = toIntId(req.params.id);
    if (!id) throw httpError(400, "Invalid book id");

    const patch = {};
    const { title, author, genre, publishedYear } = req.body;

    if (title !== undefined) patch.title = title;
    if (author !== undefined) patch.author = author;
    if (genre !== undefined) patch.genre = genre;

    if (publishedYear !== undefined) {
      const y = Number(publishedYear);
      if (!Number.isInteger(y) || y < 0) throw httpError(400, "publishedYear must be valid");
      patch.publishedYear = y;
    }

    if (Object.keys(patch).length === 0) {
      throw httpError(400, "Provide at least one field to update");
    }

    const updated = await updateBook(id, patch);
    if (!updated) throw httpError(404, "Book not found");

    res.json({ success: true, data: updated });
  } catch (e) {
    next(e);
  }
}

async function removeBook(req, res, next) {
  try {
    const id = toIntId(req.params.id);
    if (!id) throw httpError(400, "Invalid book id");

    const removed = await deleteBook(id);
    if (!removed) throw httpError(404, "Book not found");

    res.json({ success: true, data: removed });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  addBook,
  listBooks,
  editBook,
  removeBook,
};
