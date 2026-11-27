const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
const {
  logger,
  notFound,
  errorHandler
} = require("./middleware");

// Routes
const productsRouter = require("./routes/products");

// Read JSON request
app.use(express.json());

// Request logger
app.use(logger);

// Website frontend
app.use(express.static(path.join(__dirname, "public")));

// API routes
app.use("/api/products", productsRouter);

// Welcome API
app.get("/api", (req, res) => {
  res.json({
    message: "Welcome to VYORA Digital Store API",
    theme: "Cinematic Glass",
    status: "Server is running"
  });
});

// 404 handler
app.use(notFound);

// Error handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`VYORA is running at http://localhost:${PORT}`);
});
