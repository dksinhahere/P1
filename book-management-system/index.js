const express = require("express");

const adminRoutes = require("./routes/admin.routes");
const readerRoutes = require("./routes/reader.routes");

const { loggerMiddleware } = require("./middlewares/loggerMiddleware");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// log every request
app.use(loggerMiddleware);

// routes
app.use("/admin", adminRoutes);
app.use("/reader", readerRoutes);

// undefined route -> 404
app.use((req, res) => {
  res.status(404).json({ error: "404 Not Found" });
});

// centralized error handler
app.use((err, req, res, next) => {
  console.error("ERROR:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal Server Error",
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
