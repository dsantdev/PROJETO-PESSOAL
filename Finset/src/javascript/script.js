const transactionForm = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const transactionsList = document.getElementById("transactions-list");

const balanceValue = document.getElementById("balance-value");
const incomeTotal = document.getElementById("income-total");
const expenseTotal = document.getElementById("expense-total");

let transactions = [];

function updateSummary() {

    let income = 0;
    let expense = 0;

    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }
    });

    const balance = income - expense;

    incomeTotal.textContent = income.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
});

expenseTotal.textContent = expense.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
});

balanceValue.textContent = balance.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
});

}

// Função para adicionar movimentações

function addTransaction(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;

    const newTransaction = {
        id: Date.now(),
        description: description,
        amount: amount,
        type: type
    };

    transactions.push(newTransaction);

    const transactionItem = document.createElement("div");
    transactionItem.classList.add("transaction");

    const transactionName = document.createElement("span");
    transactionName.classList.add("transaction-name");
    transactionName.textContent = description;

    const transactionValue = document.createElement("span");

    const formattedAmount = amount.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

    // Verifica o tipo de movimentação

    if (type === "income") {

        transactionValue.classList.add("income-value");
        transactionValue.textContent = "+ " + formattedAmount;

    } else {

        transactionValue.classList.add("expense-value");
        transactionValue.textContent = "- " + formattedAmount;

    }

    // Adiciona elementos à página

    transactionItem.appendChild(transactionName);
    transactionItem.appendChild(transactionValue);

    transactionsList.appendChild(transactionItem);

    // Atualiza a dashboard

    updateSummary();

    // Limpa o formulário

    transactionForm.reset();

}


// Evento de envio do formulário

transactionForm.addEventListener("submit", addTransaction);