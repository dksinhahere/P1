const express = require("express");
const router = express.Router();

const ticketController = require("../controllers/ticket.controller");
const { dataCheckMiddleware } = require("../middlewares/dataCheckMiddleware");

// CRUD
router.get("/", ticketController.listTickets);
router.get("/:id", ticketController.getOneTicket);

router.post("/", dataCheckMiddleware, ticketController.addTicket);

router.put("/:id", ticketController.editTicket);
router.delete("/:id", ticketController.removeTicket);

// resolve endpoint
router.patch("/:id/resolve", ticketController.resolve);

module.exports = router;
