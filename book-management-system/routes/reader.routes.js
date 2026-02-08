const express = require("express");
const router = express.Router();

const readerController = require("../controllers/reader.controller");
const { returnCheckMiddleware } = require("../middlewares/returnCheckMiddleware");

router.get("/books", readerController.listAvailableBooks);
router.post("/borrow/:id", readerController.borrowBook);
router.post("/return/:id", returnCheckMiddleware, readerController.returnBook);

module.exports = router;
