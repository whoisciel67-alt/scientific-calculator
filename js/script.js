
const expressionDisplay = document.getElementById("expressionDisplay");
const resultDisplay = document.getElementById("resultDisplay");

let expression = "";

const buttons = document.querySelectorAll("[data-value]");

function updateDisplay() {
    let displayExpression = expression
        .replace(/sqrt\(/g, "√(")
        .replace(/pi/g, "π")
        .replace(/\*/g, "×")
        .replace(/\//g, "÷")
        .replace(/-/g, "−");

    expressionDisplay.textContent = displayExpression || "0";
}

buttons.forEach(function(button) {
    button.addEventListener("click", function() {
        const value = button.dataset.value;

        if (value === "clearButton") {
            expression = "";
            resultDisplay.textContent = "0";
            updateDisplay();
            return;
        }

        if (value === "deleteButton") {
            expression = expression.slice(0, -1);
            updateDisplay();
            return;
        }

        if (value === "equalsButton") {
            calculateAnswer();
            return;
        }

        expression += value;
        updateDisplay();
    });
});


function calculateAnswer() {
    try {
        const originalExpression = expression;

        if (!originalExpression.trim()) {
            return;
        }

        const answer = evaluateExpression(originalExpression);

        if (!Number.isFinite(answer)) {
            throw new Error("Math error");
        }

        const roundedAnswer = Number(answer.toPrecision(10));

        resultDisplay.textContent = roundedAnswer;

        if (typeof saveHistory === "function") {
            saveHistory(originalExpression, roundedAnswer);
        }

        expression = String(roundedAnswer);
        updateDisplay();

    } catch (error) {
        resultDisplay.textContent = "Error: " + error.message;
        console.error("Calculation failed:", error);
    }
}


const angleButton = document.getElementById("angleMode");

angleButton.addEventListener("click", function() {
    angleMode = angleMode === "DEG" ? "RAD" : "DEG";
    angleButton.textContent = angleMode;
});