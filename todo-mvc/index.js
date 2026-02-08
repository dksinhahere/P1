const express = require("express");
const todoRoutes = require("./routes/todo.routes");
const { notFound } = require("./middleware/notFound");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// routes
app.use("/todos", todoRoutes);

// 404 for undefined routes
app.use(notFound);

// centralized error handler
app.use((err, req, res, next) => {
  console.error("ERROR:", err);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
