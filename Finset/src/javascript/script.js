const transactionForm = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const transactionsList = document.getElementById("transactions-list");

const balanceValue = document.getElementById("balance-value");
const incomeTotal = document.getElementById("income-total");
const expenseTotal = document.getElementById("expense-total");

let transactions = [];

// Salvar movimentações no navegador
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Carregar movimentações salvas
function loadTransactions() {
    const savedTransactions = localStorage.getItem("transactions");

    if (savedTransactions) {
        transactions = JSON.parse(savedTransactions);
    }

    renderTransactions();
    updateSummary();
}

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

// Função para exibir as movimentações

function renderTransactions() {

    transactionsList.innerHTML = "";

    transactions.forEach(function(transaction) {

        const transactionItem = document.createElement("div");
        transactionItem.classList.add("transaction");

        const transactionInfo = document.createElement("div");
        transactionInfo.classList.add("transaction-info");

        const transactionName = document.createElement("span");
        transactionName.classList.add("transaction-name");
        transactionName.textContent = transaction.description;

        const transactionValue = document.createElement("span");

        const formattedAmount = transaction.amount.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

        if (transaction.type === "income") {

            transactionValue.classList.add("income-value");
            transactionValue.textContent = "+ " + formattedAmount;

        } else {

            transactionValue.classList.add("expense-value");
            transactionValue.textContent = "- " + formattedAmount;

        }

        transactionInfo.appendChild(transactionName);
        transactionInfo.appendChild(transactionValue);

        const transactionActions = document.createElement("div");
        transactionActions.classList.add("transaction-actions");

        const editButton = document.createElement("button");
        editButton.textContent = "Editar";
        editButton.classList.add("edit-button");

        editButton.addEventListener("click", function() {
            editTransaction(transaction.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Excluir";
        deleteButton.classList.add("delete-button");

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });

        transactionActions.appendChild(editButton);
        transactionActions.appendChild(deleteButton);

        transactionItem.appendChild(transactionInfo);
        transactionItem.appendChild(transactionActions);

        transactionsList.appendChild(transactionItem);

    });

}


// Função para excluir movimentações

function deleteTransaction(id) {

    const confirmation = confirm("Deseja realmente excluir esta movimentação?");

    if (confirmation) {

        transactions = transactions.filter(function(transaction) {
            return transaction.id !== id;
        });

        saveTransactions();

        renderTransactions();

        updateSummary();

    }

}


// Função para editar movimentações

function editTransaction(id) {

    const transaction = transactions.find(function(item) {
        return item.id === id;
    });

    if (!transaction) {
        return;
    }

    const newDescription = prompt(
        "Digite a nova descrição:",
        transaction.description
    );

    if (newDescription === null) {
        return;
    }

    const newAmount = prompt(
        "Digite o novo valor:",
        transaction.amount
    );

    if (newAmount === null) {
        return;
    }

    const updatedDescription = newDescription.trim();
    const updatedAmount = Number(newAmount.replace(",", "."));

    if (updatedDescription === "" || !Number.isFinite(updatedAmount) || updatedAmount <= 0) {

        alert("Informe uma descrição e um valor válido.");

        return;

    }

    transaction.description = updatedDescription;
    transaction.amount = updatedAmount;

    saveTransactions();

    renderTransactions();

    updateSummary();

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

    saveTransactions();

    renderTransactions();

    updateSummary();

    transactionForm.reset();

}

//Evento do formulário

transactionForm.addEventListener("submit", addTransaction);

loadTransactions();

