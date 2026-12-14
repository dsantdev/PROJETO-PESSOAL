const transactionForm = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const categoryGroup = categoryInput.parentElement;
const transactionsList = document.getElementById("transactions-list");
const monthFilter = document.getElementById("month-filter");

const balanceValue = document.getElementById("balance-value");
const incomeTotal = document.getElementById("income-total");
const expenseTotal = document.getElementById("expense-total");

const formfeedback = document.getElementById("form-feedback");

const expensesChartCanvas = document.getElementById("expenses-chart");
const chartEmptyMessage = document.getElementById("chart-empty-message");


let transactions = [];

let expensesChart = null;

// Controlar exibição da categoria
function toggleCategoryField() {
    if (typeInput.value === "expense") {
        categoryGroup.style.display = "flex";
    } else {
        categoryGroup.style.display = "none";
        categoryInput.value = "";
    }
}

typeInput.addEventListener("change", toggleCategoryField);

// Salvar movimentações no navegador
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Gerar data atual no formato AAAA-MM-DD

function getCurrentDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Carregar movimentações salvas
function loadTransactions() {
    const savedTransactions = localStorage.getItem("transactions");

    if (savedTransactions) {
    transactions = JSON.parse(savedTransactions);

    transactions.forEach(function(transaction) {
        if (!transaction.date) {
            const oldDate = new Date(transaction.id);

            transaction.date = [
                oldDate.getFullYear(),
                String(oldDate.getMonth() + 1).padStart(2, "0"),
                String(oldDate.getDate()).padStart(2, "0")
            ].join("-");
        }
    });

    saveTransactions();
}

    renderTransactions();
    updateSummary();
}

// Filtrar movimentações pelo mês selecionado

function getFilteredTransactions() {
    const selectedMonth = monthFilter.value;

    if (selectedMonth === "") {
        return transactions;
    }

    return transactions.filter(function(transaction) {
        return transaction.date.startsWith(selectedMonth);
    });
}


function updateSummary() {

    const filteredTransactions = getFilteredTransactions();

    let income = 0;
    let expense = 0;

    filteredTransactions.forEach(function(transaction) {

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

    updateExpensesChart();

}

// Traduzir o valor da categoria para exibição

function getCategoryName(category) {
    const categories = {
        alimentacao: "Alimentação",
        transporte: "Transporte",
        saude: "Saúde",
        lazer: "Lazer",
        educacao: "Educação",
        moradia: "Moradia",
        compras: "Compras",
        outros: "Outros"
    };

    return categories[category] || "Sem categoria";
}

//Agrupar despesas por categoria

function getExpensesByCategory() {
    const expensesByCategory = {};

    getFilteredTransactions().forEach(function(transaction) {
        if (transaction.type === "expense") {
            const category = getCategoryName(transaction.category);

            if (!expensesByCategory[category]) {
                expensesByCategory[category] = 0;
            }

            expensesByCategory[category] += transaction.amount;
        }
    });

    return expensesByCategory;
}

// Criar e atualizar o gráfico de despesas

function updateExpensesChart() {
    const expensesByCategory = getExpensesByCategory();

    const categories = Object.keys(expensesByCategory);
    const values = Object.values(expensesByCategory);
    const totalExpenses = values.reduce(function(total, value) {
        return total + value;
    }, 0);

    // Remover o gráfico anterior, se existir
    if (expensesChart) {
        expensesChart.destroy();
    }

    // Não criar gráfico se ainda não houver despesas
    if (categories.length === 0) {
        expensesChart = null;
        expensesChartCanvas.style.display = "none";
        chartEmptyMessage.style.display = "block";
        return;
    }

    expensesChartCanvas.style.display = "block";
    chartEmptyMessage.style.display = "none";

    expensesChart = new Chart(expensesChartCanvas, {
        type: "doughnut",

        data: {
            labels: categories,

            datasets: [{
                data: values,
                backgroundColor: [
                    "#1F3724",
                    "#AA060B",
                    "#52835f",
                    "#D9A441",
                    "#A6B8A0",
                    "#C78B78",
                    "#8A9A75",
                    "#B8A58A"
                ],
                borderWidth: 2,
                borderColor: "#F5F1E9"
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            devicePixelRatio: Math.max(window.devicePixelRatio || 1, 2),

            plugins: {
                legend: {
                    position: "bottom"
                },

                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.raw;
                            const percentage = (value / totalExpenses) *100;

                            return context.label + ": " +
                                value.toLocaleString("pt-BR", {
                                    style: "currency",
                                    currency: "BRL"
                                }) +
                                " (" + percentage.toFixed(1) + "%)";
                        }
                    }
                }
            }
        },

            plugins: [{
            id: "centerText",

            afterDraw: function(chart) {
                const { ctx, chartArea } = chart;

                if (!chartArea) {
                     return;
                }

                const centerX = (chartArea.left + chartArea.right) / 2;
                const centerY = (chartArea.top + chartArea.bottom) / 2;

                ctx.save();

                ctx.textAlign = "center";
                ctx.textBaseline = "middle";

                ctx.font = "bold 13px Arial";
                ctx.fillStyle = "#344D3B";
                ctx.fillText("Total gasto", centerX, centerY - 12);

                ctx.font = "bold 17px Arial";
                ctx.fillStyle = "#1F3724";

                ctx.fillText(
                    totalExpenses.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL"
                    }),
                    centerX,
                    centerY + 12
                );

                ctx.restore();
            }
        }]
    });
}

// Função para exibir as movimentações

function renderTransactions() {

    transactionsList.innerHTML = "";

    getFilteredTransactions().forEach(function(transaction) {

        const transactionItem = document.createElement("div");
        transactionItem.classList.add("transaction");

        const transactionInfo = document.createElement("div");
        transactionInfo.classList.add("transaction-info");

        const transactionName = document.createElement("span");
        transactionName.classList.add("transaction-name");
        transactionName.textContent = transaction.description;

        const transactionCategory = document.createElement("span");
        transactionCategory.classList.add("transaction-category");
        
        if (transaction.type === "expense") {
            transactionCategory.textContent = "Categoria: " + getCategoryName(transaction.category);
        }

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
        
        if (transaction.type === "expense") {
            transactionInfo.appendChild(transactionCategory);
        }
        
        transactionInfo.appendChild(transactionValue);

        const transactionActions = document.createElement("div");
        transactionActions.classList.add("transaction-actions");

        const editButton = document.createElement("button");
        editButton.textContent = "Editar";
        editButton.classList.add("edit-button");

        editButton.addEventListener("click", function() {
            editTransaction(transaction.id, transactionItem);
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

function editTransaction(id, transactionItem) {

    const transaction = transactions.find(function(item) {
        return item.id === id;
    });

    if (!transaction) {
        return;
    }

    // Evitar abrir mais de um formulário
    if (transactionItem.querySelector(".edit-form")) {
        return;
    }

    // Criar formulário
    const editForm = document.createElement("form");
    editForm.classList.add("edit-form");

    // Campo de descrição
    const descriptionField = document.createElement("input");
    descriptionField.type = "text";
    descriptionField.value = transaction.description;
    descriptionField.required = true;
    descriptionField.placeholder = "Descrição";

    // Campo de valor
    const amountField = document.createElement("input");
    amountField.type = "number";
    amountField.value = transaction.amount;
    amountField.min = "0.01";
    amountField.step = "0.01";
    amountField.required = true;
    amountField.placeholder = "Valor";

    //Campo de categoria

    let categoryField = null;

    if (transaction.type === "expense") {
        categoryField = document.createElement("select");

        const emptyOption = document.createElement("option");
        emptyOption.value = "";
        emptyOption.textContent = "Selecione uma categoria";

        categoryField.appendChild(emptyOption);

        const categoryOptions = [
        { value: "alimentacao", text: "Alimentação" },
        { value: "transporte", text: "Transporte" },
        { value: "saude", text: "Saúde" },
        { value: "lazer", text: "Lazer" },
        { value: "educacao", text: "Educação" },
        { value: "moradia", text: "Moradia" },
        { value: "compras", text: "Compras" },
        { value: "outros", text: "Outros" }
    ];

    categoryOptions.forEach(function(option) {
        const categoryOption = document.createElement("option");

        categoryOption.value = option.value;
        categoryOption.textContent = option.text;

        categoryField.appendChild(categoryOption);
    });

    categoryField.value = transaction.category || "";

    }

    // Botão salvar
    const saveButton = document.createElement("button");
    saveButton.type = "submit";
    saveButton.textContent = "Salvar";

    // Botão cancelar
    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.textContent = "Cancelar";

    // Montar formulário
    editForm.appendChild(descriptionField);
    editForm.appendChild(amountField);

     if (categoryField) {
    editForm.appendChild(categoryField);    
    }

    editForm.appendChild(saveButton);
    editForm.appendChild(cancelButton);

    transactionItem.appendChild(editForm);

    // Salvar alterações
    editForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const updatedDescription = descriptionField.value.trim();
        const updatedAmount = Number(amountField.value);

        const updateCategory = categoryField
            ? categoryField.value
            : "";

        if (
            updatedDescription === "" ||
            !Number.isFinite(updatedAmount) ||
            updatedAmount <= 0 ||
            (transaction.type === "expense" && updatedCategory === "")
        ) {
            alert("Informe uma descrição, um valor e uma categoria válidos.");
            return;
        }

        transaction.description = updatedDescription;
        transaction.amount = updatedAmount;

        if (transaction.type === "expense") {
            transaction.category = updateCategory;
        }

        saveTransactions();
        renderTransactions();
        updateSummary();

    });

    // Cancelar edição
    cancelButton.addEventListener("click", function() {
        renderTransactions();
    });

}


// Função para adicionar movimentações

function addTransaction(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;

    //Validar descrição
    if (description === "") {
        formfeedback.textContent = "Informe uma descrição";
        return;
    }

    //Validar valor
    if (!Number.isFinite(amount) || amount <=0) {
        formfeedback.textContent = "Informe um valor maior que zero";
        return;
    }

    //Validar tipo
    if (type !== "income" && type !== "expense") {
        formfeedback.textContent = "Selecione um tipo de movimentação válido";
        return;
    }

    //Validar categoria das despesas
    if (type === "expense" && category === "") {
        formfeedback.textContent = "Selecione uma categoria para a despesa"
        return;
    }

    //Criar nova movimentação

    const newTransaction = {

        id: Date.now(),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: getCurrentDate()
    };

    transactions.push(newTransaction);

    saveTransactions();
    renderTransactions();
    updateSummary();

    transactionForm.reset();

    formfeedback.textContent = "Movimentação cadastrada com sucesso!";
}

//Evento do formulário

transactionForm.addEventListener("submit", addTransaction);

// Atualizar informações ao selecionar outro mês

monthFilter.addEventListener("change", function() {
    renderTransactions();
    updateSummary();
});

monthFilter.value = getCurrentDate().slice(0, 7);

loadTransactions();
toggleCategoryField();
