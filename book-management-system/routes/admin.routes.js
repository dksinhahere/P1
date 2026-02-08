const express = require("express");
const router = express.Router();

const adminController = require("../controllers/admin.controller");

router.post("/books", adminController.addBook);
router.get("/books", adminController.listBooks);
router.patch("/books/:id", adminController.editBook);
router.delete("/books/:id", adminController.removeBook);

module.exports = router;
