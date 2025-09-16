const API_URL = "http://localhost:5000";

// Add Expense
document.getElementById("expenseForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const person = document.getElementById("person").value;
  const amount = document.getElementById("amount").value;
  const description = document.getElementById("description").value;

  const res = await fetch(`${API_URL}/add-expense`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ person, amount, description })
  });
  await res.json();
  loadExpenses();
  document.getElementById("expenseForm").reset();
});

// Load Expenses
async function loadExpenses() {
  const res = await fetch(`${API_URL}/expenses`);
  const expenses = await res.json();
  const tbody = document.querySelector("#expensesTable tbody");
  tbody.innerHTML = "";
  expenses.forEach(e => {
    const row = `<tr><td>${e.person}</td><td>${e.amount}</td><td>${e.description}</td></tr>`;
    tbody.innerHTML += row;
  });
}

// Calculate Balance
document.getElementById("calculateBtn").addEventListener("click", async () => {
  const res = await fetch(`${API_URL}/calculate-balance`);
  const data = await res.json();
  const ul = document.getElementById("balanceList");
  ul.innerHTML = "";
  for (const person in data.balances) {
    const balance = data.balances[person];
    let text = "";
    if (balance > 0) text = `${person} should receive ₹${balance}`;
    else if (balance < 0) text = `${person} should pay ₹${Math.abs(balance)}`;
    else text = `${person} is settled`;
    const li = document.createElement("li");
    li.textContent = text;
    ul.appendChild(li);
  }
});

// Initial load
loadExpenses();
