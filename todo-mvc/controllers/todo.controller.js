const {
  toIntId,
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
  searchTodos,
} = require("../models/todo.model");

function badRequest(message) {
  const err = new Error(message);
  err.status = 400;
  return err;
}

function notFound(message) {
  const err = new Error(message);
  err.status = 404;
  return err;
}

async function listTodos(req, res, next) {
  try {
    const todos = await getAllTodos();
    res.json({ success: true, data: todos });
  } catch (e) {
    next(e);
  }
}

async function getOneTodo(req, res, next) {
  try {
    const id = toIntId(req.params.id);
    if (!id) throw badRequest("Invalid todo id");

    const todo = await getTodoById(id);
    if (!todo) throw notFound(`Todo with id ${id} not found`);

    res.json({ success: true, data: todo });
  } catch (e) {
    next(e);
  }
}

async function addTodo(req, res, next) {
  try {
    const { title, completed } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      throw badRequest("title is required and must be a non-empty string");
    }

    const newTodo = await createTodo({
      title: title.trim(),
      completed: completed ?? false,
    });

    res.status(201).json({ success: true, data: newTodo });
  } catch (e) {
    next(e);
  }
}

async function editTodo(req, res, next) {
  try {
    const id = toIntId(req.params.id);
    if (!id) throw badRequest("Invalid todo id");

    const patch = {};
    const { title, completed } = req.body;

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        throw badRequest("title must be a non-empty string if provided");
      }
      patch.title = title.trim();
    }

    if (completed !== undefined) {
      if (typeof completed !== "boolean") {
        // allow 0/1, "true"/"false" ? keep it strict to avoid mystery bugs
        throw badRequest("completed must be a boolean if provided");
      }
      patch.completed = completed;
    }

    if (Object.keys(patch).length === 0) {
      throw badRequest("Provide at least one field to update (title/completed)");
    }

    const updated = await updateTodo(id, patch);
    if (!updated) throw notFound(`Todo with id ${id} not found`);

    res.json({ success: true, data: updated });
  } catch (e) {
    next(e);
  }
}

async function removeTodo(req, res, next) {
  try {
    const id = toIntId(req.params.id);
    if (!id) throw badRequest("Invalid todo id");

    const removed = await deleteTodo(id);
    if (!removed) throw notFound(`Todo with id ${id} not found`);

    res.json({ success: true, data: removed });
  } catch (e) {
    next(e);
  }
}

async function search(req, res, next) {
  try {
    const q = req.query.q;
    const results = await searchTodos(q);
    res.json({ success: true, query: q ?? "", data: results });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  listTodos,
  getOneTodo,
  addTodo,
  editTodo,
  removeTodo,
  search,
};
