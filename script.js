
// Get the calculator display elements
const expressionDisplay = document.getElementById("expressionDisplay");
const resultDisplay = document.getElementById("resultDisplay");

// Store the current expression
let expression = "";

// Get all calculator buttons
const buttons = document.querySelectorAll("[data-value]");

// Update the expression on the screen
function updateDisplay() {
    expressionDisplay.textContent = expression || "0";
}

// Listen for button clicks
buttons.forEach(function(button) {
    button.addEventListener("click", function() {
        const value = button.dataset.value;

        // Delete the last character
        if (value === "deleteButton") {
            expression = expression.slice(0, -1);
            updateDisplay();
            return;
        }

        // Calculate the answer
        if (value === "equalsButton") {
            calculateAnswer();
            return;
        }

        // Add the clicked value to the expression
        expression += value;
        updateDisplay();
    });
});

// Calculate the expression
function calculateAnswer() {
    try {
        // Only allow basic arithmetic for now
        if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
            throw new Error("Unsupported expression");
        }

        if (expression.trim() === "") {
            return;
        }

        const answer = Function(
            '"use strict"; return (' + expression + ')'
        )();

        if (!Number.isFinite(answer)) {
            throw new Error("Invalid calculation");
        }

        resultDisplay.textContent = answer;
        expression = String(answer);
        updateDisplay();

    } catch (error) {
        resultDisplay.textContent = "Error";
        console.log(error);
    }
}
