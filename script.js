//get the display elements
const expressionDisplay = document.getElementById("expressionDisplay");
const resultDisplay = document.getElementById("resultDisplay");

//store the current calculation
let expression = "";

//get all calulator buttons
const button = document.querySelectorAll("[data-value]");

//listen for button clicks
buttons.forEach(function(button) {
    button.addEventListener("click", function() {
        const value = button.dataset.value;

        expression += value;

        expressionDisplay.textContent = expression;
    });
});

//delte the last character
document.getElementById("deleteButton").addEventListener("click", function() {

    expression = expression.slice(0, -1);

    expressionDisplay.textContent = expression || "0";

});

// Calculate the answer
document.getElementById("equalsButton").addEventListener("click", function() {

    try {
        // This first version only supports basic arithmetic.
        // We will replace this with our own expression parser.

        if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
            throw new Error("Invalid expression");
        }

        const answer = Function('"use strict"; return (' + expression + ')')();

        if (!Number.isFinite(answer)) {
            throw new Error("Invalid calculation");
        }

        resultDisplay.textContent = answer;
    }

    catch (error) {
        resultDisplay.textContent = "Error";

        console.log(error.message);

    }
});