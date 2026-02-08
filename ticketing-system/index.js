const express = require("express");
const ticketRoutes = require("./routes/ticket.routes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// main router
app.use("/tickets", ticketRoutes);

// undefined routes => 404
app.use((req, res) => {
  res.status(404).json({ error: "404 Not Found" });
});

// error handler
app.use((err, req, res, next) => {
  console.error("ERROR:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal Server Error",
  });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
