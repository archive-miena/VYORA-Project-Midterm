const logger = (req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
};

// Authentication middleware
const requireAuth = (req, res, next) => {
  const token = req.headers.authorization;

  if (token === "Bearer vyora-secret") {
    next();
  } else {
    res.status(401).json({
      success: false,
      message: "Unauthorized. Invalid token."
    });
  }
};

// 404 handler
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: "Page or endpoint not found"
  });
};

// Error handler
const errorHandler = (err, req, res, next) => {
  console.error(err.message);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error"
  });
};

module.exports = {
  logger,
  requireAuth,
  notFound,
  errorHandler
};
