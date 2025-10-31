// ---------------------------------------------
// Middleware Implementation for Logging and Bearer Token Authentication
// ---------------------------------------------

const express = require("express");
const app = express();
const PORT = 3000;

// ---------------------
// 🧩 Middleware 1: Request Logger (Global)
// ---------------------
app.use((req, res, next) => {
  const currentTime = new Date().toLocaleString();
  console.log(`[${currentTime}] ${req.method} ${req.url}`);
  next(); // pass control to next middleware/route
});

// ---------------------
// 🧩 Middleware 2: Bearer Token Authentication
// ---------------------
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"]; // e.g., "Bearer mysecrettoken"

  if (!authHeader) {
    return res.status(401).json({ error: "Authorization header missing" });
  }

  const token = authHeader.split(" ")[1]; // extract token after 'Bearer'

  if (token === "mysecrettoken") {
    next(); // token valid → proceed to protected route
  } else {
    return res.status(403).json({ error: "Invalid or missing Bearer token" });
  }
};

// ---------------------
// 🌐 Public Route (No Authentication)
// ---------------------
app.get("/public", (req, res) => {
  res.json({
    message: "Welcome to the public route! No authentication required.",
  });
});

// ---------------------
// 🔒 Protected Route (Requires Bearer Token)
// ---------------------
app.get("/protected", authenticateToken, (req, res) => {
  res.json({
    message: "Access granted to protected route!",
    info: "You have provided a valid Bearer token.",
  });
});

// ---------------------
// 🚀 Start the Server
// ---------------------
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
