// -----------------------------------------------------
// Account Transfer System with Balance Validation
// -----------------------------------------------------

const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());

// --------------------------------------
// ✅ MongoDB Connection
// --------------------------------------
mongoose
  .connect("mongodb://127.0.0.1:27017/bankDB", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// --------------------------------------
// 🧩 Mongoose Schema and Model
// --------------------------------------
const accountSchema = new mongoose.Schema({
  name: String,
  balance: {
    type: Number,
    required: true,
    min: 0,
  },
});

const Account = mongoose.model("Account", accountSchema);

// --------------------------------------
// 🧩 Route 1: Create Account
// --------------------------------------
app.post("/accounts", async (req, res) => {
  try {
    const { name, balance } = req.body;
    if (!name || balance === undefined)
      return res.status(400).json({ error: "Name and balance are required" });

    const account = new Account({ name, balance });
    await account.save();

    res.status(201).json({
      message: "Account created successfully",
      account,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --------------------------------------
// 🧩 Route 2: Get All Accounts
// --------------------------------------
app.get("/accounts", async (req, res) => {
  try {
    const accounts = await Account.find();
    res.json(accounts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --------------------------------------
// 🧩 Route 3: Transfer Money (Main Logic)
// --------------------------------------
app.post("/transfer", async (req, res) => {
  try {
    const { from, to, amount } = req.body;

    if (!from || !to || !amount)
      return res
        .status(400)
        .json({ error: "From, To, and Amount fields are required" });

    if (amount <= 0)
      return res.status(400).json({ error: "Transfer amount must be positive" });

    // Find sender and receiver accounts
    const sender = await Account.findOne({ name: from });
    const receiver = await Account.findOne({ name: to });

    if (!sender) return res.status(404).json({ error: "Sender not found" });
    if (!receiver) return res.status(404).json({ error: "Receiver not found" });

    // Check sender balance
    if (sender.balance < amount)
      return res
        .status(400)
        .json({ error: "Insufficient balance in sender's account" });

    // Perform logical (sequential) updates
    sender.balance -= amount;
    receiver.balance += amount;

    // Save updates sequentially
    await sender.save();
    await receiver.save();

    res.json({
      message: "✅ Transfer successful",
      from: sender.name,
      to: receiver.name,
      amountTransferred: amount,
      senderBalance: sender.balance,
      receiverBalance: receiver.balance,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --------------------------------------
// 🧩 Route 4: Get Single Account by Name
// --------------------------------------
app.get("/accounts/:name", async (req, res) => {
  try {
    const account = await Account.findOne({ name: req.params.name });
    if (!account) return res.status(404).json({ error: "Account not found" });
    res.json(account);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --------------------------------------
// 🚀 Start Server
// --------------------------------------
const PORT = 3000;
app.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
);
