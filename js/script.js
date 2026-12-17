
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

        const answer = evaluateExpression(expression);
        const roundedAnswer = Number(answer.toPrecision(10));

        resultDisplay.textContent = roundedAnswer;

        saveHistory(originalExpression, roundedAnswer);

        expression = String(roundedAnswer);
        updateDisplay();

    } catch (error) {
        resultDisplay.textContent = error.message;
        console.error("Calculator error:", error);
    }
}

const angleButton = document.getElementById("angleMode");

angleButton.addEventListener("click", function() {
    angleMode = angleMode === "DEG" ? "RAD" : "DEG";
    angleButton.textContent = angleMode;
});