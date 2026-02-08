const express = require("express");
const router = express.Router();

const todoController = require("../controllers/todo.controller");

// order matters: /search must come before /:id
router.get("/", todoController.listTodos);
router.get("/search", todoController.search);

router.post("/", todoController.addTodo);

router.get("/:id", todoController.getOneTodo);
router.put("/:id", todoController.editTodo);
router.delete("/:id", todoController.removeTodo);

module.exports = router;
