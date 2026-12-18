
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

/* HISTORY PANEL */

const historyToggle = document.getElementById("historyToggle");
const historyPanel = document.getElementById("historyPanel");
const historyBackdrop = document.getElementById("historyBackdrop");
const closeHistory = document.getElementById("closeHistory");

// Open history
historyToggle.addEventListener("click", function() {
    historyPanel.classList.add("active");
    historyBackdrop.classList.add("active");
});

// Close history
closeHistory.addEventListener("click", function() {
    historyPanel.classList.remove("active");
    historyBackdrop.classList.remove("active");
});

// Close when clicking outside
historyBackdrop.addEventListener("click", function() {
    historyPanel.classList.remove("active");
    historyBackdrop.classList.remove("active");
});

// keyboard support


document.addEventListener("keydown", function(event) {

    // Don't interfere when typing in an input field
    if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA"
    ) {
        return;
    }

    const key = event.key;

    // Numbers and mathematical operators
    if (/^[0-9+\-*/^().]$/.test(key)) {
        expression += key;
        updateDisplay();
        return;
    }

    // Enter = calculate
    if (key === "Enter") {
        event.preventDefault();
        calculateAnswer();
        return;
    }

    // Backspace = delete
    if (key === "Backspace") {
        event.preventDefault();
        expression = expression.slice(0, -1);
        updateDisplay();
        return;
    }

    // Escape = clear
    if (key === "Escape") {
        expression = "";
        resultDisplay.textContent = "0";
        updateDisplay();
    }
});