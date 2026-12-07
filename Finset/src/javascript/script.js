const transactionForm = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const transactionsList = document.getElementById("transactions-list");

// Função para adicionar movimentações

function addTransaction(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;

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

    // Limpa o formulário

    transactionForm.reset();

}


// Evento de envio do formulário

transactionForm.addEventListener("submit", addTransaction);