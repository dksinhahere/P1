const { toIntId, getBookById } = require("../models/book.model");

function daysBetween(a, b) {
  const ms = b.getTime() - a.getTime();
  return ms / (1000 * 60 * 60 * 24);
}

async function returnCheckMiddleware(req, res, next) {
  try {
    const id = toIntId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid book id" });

    const book = await getBookById(id);
    if (!book) return res.status(404).json({ error: "Book not found" });

    if (book.status !== "borrowed") {
      return res.status(400).json({ error: "Book is not borrowed." });
    }

    if (!book.borrowedDate) {
      return res.status(400).json({ error: "Borrowed date missing on this book." });
    }

    const borrowed = new Date(book.borrowedDate);
    const now = new Date();

    if (Number.isNaN(borrowed.getTime())) {
      return res.status(400).json({ error: "Invalid borrowedDate stored in book." });
    }

    const diffDays = daysBetween(borrowed, now);

    if (diffDays < 3) {
      return res
        .status(400)
        .json({ error: "Book cannot be returned within 3 days of borrowing." });
    }

    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { returnCheckMiddleware };
