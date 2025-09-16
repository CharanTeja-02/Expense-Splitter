const express = require("express");
const fs = require("fs");
const path = require("path");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

const DATA_FILE = path.join(__dirname, "expenses.json");

// Ensure JSON file exists
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([]));
}

// Add Expense
app.post("/add-expense", (req, res) => {
  const { person, amount, description } = req.body;
  if (!person || !amount) return res.status(400).json({ message: "Person and amount required" });

  const expenses = JSON.parse(fs.readFileSync(DATA_FILE));
  expenses.push({ person, amount: Number(amount), description: description || "" });
  fs.writeFileSync(DATA_FILE, JSON.stringify(expenses, null, 2));

  res.json({ message: "Expense added successfully", expenses });
});

// Get All Expenses
app.get("/expenses", (req, res) => {
  const expenses = JSON.parse(fs.readFileSync(DATA_FILE));
  res.json(expenses);
});

// Calculate Balance
app.get("/calculate-balance", (req, res) => {
  const expenses = JSON.parse(fs.readFileSync(DATA_FILE));
  if (expenses.length === 0) return res.json({ message: "No expenses found" });

  const total = expenses.reduce((acc, e) => acc + e.amount, 0);
  const people = [...new Set(expenses.map(e => e.person))];
  const share = total / people.length;

  const balances = {};
  people.forEach(person => {
    const paid = expenses.filter(e => e.person === person).reduce((acc, e) => acc + e.amount, 0);
    balances[person] = +(paid - share).toFixed(2); // positive = gets back, negative = owes
  });

  res.json({ total, share, balances });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
