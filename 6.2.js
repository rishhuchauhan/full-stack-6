// ---------------------------------------------
// JWT Authentication for Secure Banking API Endpoints
// ---------------------------------------------

const express = require("express");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());

const PORT = 3000;
const SECRET_KEY = "mysecretkey"; // Secret key for JWT signing

// Hardcoded user credentials for login
const user = {
  username: "rishav",
  password: "12345"
};

// Simulated bank account balance
let accountBalance = 1000;

// ---------------------
// 🧩 Route 1: Login (Generate JWT Token)
// ---------------------
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  // Validate hardcoded user credentials
  if (username === user.username && password === user.password) {
    // Generate JWT token
    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: "1h" });
    res.json({
      message: "Login successful",
      token: token
    });
  } else {
    res.status(401).json({ error: "Invalid username or password" });
  }
});

// ---------------------
// 🧩 Middleware: Verify JWT Token
// ---------------------
function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"]; // Example: Bearer <token>
  if (!authHeader) return res.status(401).json({ error: "Token missing" });

  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Invalid token format" });

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) return res.status(403).json({ error: "Invalid or expired token" });
    req.user = decoded; // attach user info to request
    next();
  });
}

// ---------------------
// 🏦 Route 2: View Balance (Protected)
// ---------------------
app.get("/balance", verifyToken, (req, res) => {
  res.json({
    username: req.user.username,
    balance: accountBalance
  });
});

// ---------------------
// 💰 Route 3: Deposit Money (Protected)
// ---------------------
app.post("/deposit", verifyToken, (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0)
    return res.status(400).json({ error: "Invalid deposit amount" });

  accountBalance += amount;
  res.json({
    message: `Successfully deposited ₹${amount}`,
    newBalance: accountBalance
  });
});

// ---------------------
// 💸 Route 4: Withdraw Money (Protected)
// ---------------------
app.post("/withdraw", verifyToken, (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0)
    return res.status(400).json({ error: "Invalid withdrawal amount" });

  if (amount > accountBalance)
    return res.status(400).json({ error: "Insufficient balance" });

  accountBalance -= amount;
  res.json({
    message: `Successfully withdrew ₹${amount}`,
    remainingBalance: accountBalance
  });
});

// ---------------------
// 🚀 Start the Server
// ---------------------
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
