const {
  toIntId,
  getAllTickets,
  getTicketById,
  createTicket,
  updateTicket,
  deleteTicket,
  resolveTicket,
} = require("../models/ticket.model");

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function listTickets(req, res, next) {
  try {
    const tickets = await getAllTickets();
    res.json({ success: true, data: tickets });
  } catch (e) {
    next(e);
  }
}

async function getOneTicket(req, res, next) {
  try {
    const id = toIntId(req.params.id);
    if (!id) throw httpError(400, "Invalid ticket id");

    const ticket = await getTicketById(id);
    if (!ticket) throw httpError(404, `Ticket with id ${id} not found`);

    res.json({ success: true, data: ticket });
  } catch (e) {
    next(e);
  }
}

async function addTicket(req, res, next) {
  try {
    // middleware already validated required fields
    const { title, description, priority, user } = req.body;

    const ticket = await createTicket({ title, description, priority, user });
    res.status(201).json({ success: true, data: ticket });
  } catch (e) {
    next(e);
  }
}

async function editTicket(req, res, next) {
  try {
    const id = toIntId(req.params.id);
    if (!id) throw httpError(400, "Invalid ticket id");

    const { title, description, priority } = req.body;

    const patch = {};
    if (title !== undefined) patch.title = title;
    if (description !== undefined) patch.description = description;
    if (priority !== undefined) patch.priority = priority;

    if (Object.keys(patch).length === 0) {
      throw httpError(
        400,
        "Provide at least one field to update (title/description/priority)"
      );
    }

    const updated = await updateTicket(id, patch);
    if (!updated) throw httpError(404, `Ticket with id ${id} not found`);

    res.json({ success: true, data: updated });
  } catch (e) {
    next(e);
  }
}

async function removeTicket(req, res, next) {
  try {
    const id = toIntId(req.params.id);
    if (!id) throw httpError(400, "Invalid ticket id");

    const removed = await deleteTicket(id);
    if (!removed) throw httpError(404, `Ticket with id ${id} not found`);

    res.json({ success: true, data: removed });
  } catch (e) {
    next(e);
  }
}

async function resolve(req, res, next) {
  try {
    const id = toIntId(req.params.id);
    if (!id) throw httpError(400, "Invalid ticket id");

    const result = await resolveTicket(id);
    if (!result) throw httpError(404, `Ticket with id ${id} not found`);

    if (result.alreadyResolved) {
      return res.status(200).json({
        success: true,
        message: "Ticket was already resolved",
        data: result.ticket,
      });
    }

    res.status(200).json({
      success: true,
      message: "Ticket resolved successfully",
      data: result.ticket,
    });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  listTickets,
  getOneTicket,
  addTicket,
  editTicket,
  removeTicket,
  resolve,
};
