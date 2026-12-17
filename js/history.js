
let calculationHistory = JSON.parse(
    localStorage.getItem("calculatorHistory")
) || [];

function saveHistory(expression, result) {
    const calculation = {
        expression: expression,
        result: result,
        date: new Date().toLocaleString()
    };

    calculationHistory.unshift(calculation);

    // Keep only the latest 20 calculations
    calculationHistory = calculationHistory.slice(0, 20);

    localStorage.setItem(
        "calculatorHistory",
        JSON.stringify(calculationHistory)
    );

    displayHistory();
}

function displayHistory() {
    const historyList = document.getElementById("historyList");

    if (!historyList) return;

    historyList.innerHTML = "";

    if (calculationHistory.length === 0) {
        historyList.innerHTML = "<p>No calculations yet.</p>";
        return;
    }

    calculationHistory.forEach(function(item) {
        const entry = document.createElement("div");
        entry.className = "history-entry";

        const expression = document.createElement("p");
        expression.textContent = item.expression;

        const result = document.createElement("strong");
        result.textContent = "= " + item.result;

        const date = document.createElement("small");
        date.textContent = item.date;

        entry.appendChild(expression);
        entry.appendChild(result);
        entry.appendChild(date);

        historyList.appendChild(entry);
    });
}

function clearHistory() {
    calculationHistory = [];

    localStorage.removeItem("calculatorHistory");

    displayHistory();
}

document.addEventListener("DOMContentLoaded", function() {
    displayHistory();

    const clearButton = document.getElementById("clearHistory");

    if (clearButton) {
        clearButton.addEventListener("click", clearHistory);
    }
});
