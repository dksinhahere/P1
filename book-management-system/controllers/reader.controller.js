const {
  toIntId,
  getAllBooks,
  getBookById,
  setBookBorrowed,
  setBookReturned,
} = require("../models/book.model");

const { logBorrow, logReturn } = require("../middlewares/transactionLogger");

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function listAvailableBooks(req, res, next) {
  try {
    const books = await getAllBooks();
    const available = books.filter((b) => b.status === "available");
    res.json({ success: true, data: available });
  } catch (e) {
    next(e);
  }
}

async function borrowBook(req, res, next) {
  try {
    const id = toIntId(req.params.id);
    if (!id) throw httpError(400, "Invalid book id");

    const { readerName } = req.body;
    if (!readerName || typeof readerName !== "string" || !readerName.trim()) {
      throw httpError(400, "readerName is required");
    }

    const existing = await getBookById(id);
    if (!existing) throw httpError(404, "Book not found");

    const result = await setBookBorrowed(id, readerName);
    if (!result) throw httpError(404, "Book not found");

    if (result.error) {
      throw httpError(400, "Book is not available to borrow");
    }

    logBorrow(result.book.borrowedBy, result.book.title);

    res.status(200).json({
      success: true,
      message: "Book borrowed successfully",
      data: result.book,
    });
  } catch (e) {
    next(e);
  }
}

async function returnBook(req, res, next) {
  try {
    const id = toIntId(req.params.id);
    if (!id) throw httpError(400, "Invalid book id");

    const book = await getBookById(id);
    if (!book) throw httpError(404, "Book not found");

    // We clear borrower info after return, so capture name/title now
    const borrower = book.borrowedBy || "Unknown Reader";
    const title = book.title || "Unknown Book";

    const updated = await setBookReturned(id);
    if (!updated) throw httpError(404, "Book not found");

    logReturn(borrower, title);

    res.status(200).json({
      success: true,
      message: "Book returned successfully",
      data: updated,
    });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  listAvailableBooks,
  borrowBook,
  returnBook,
};
