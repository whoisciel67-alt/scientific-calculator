let calculatorMemory = Number(
    localStorage.getItem("calculatorMemory")
) || 0;

function updateMemoryIndicator() {
    const indicator = document.getElementById("memoryIndicator");

    if (indicator) {
        indicator.textContent = calculatorMemory !== 0 ? "M" : "";
    }
}

function memoryClear() {
    calculatorMemory = 0;
    localStorage.removeItem("calculatorMemory");
    updateMemoryIndicator();
}

function memoryRecall() {
    expression += String(calculatorMemory);
    updateDisplay();
}

function memoryAdd() {
    calculatorMemory += Number(resultDisplay.textContent);

    localStorage.setItem("calculatorMemory", calculatorMemory);
    updateMemoryIndicator();
}

function memorySubtract() {
    calculatorMemory -= Number(resultDisplay.textContent);

    localStorage.setItem("calculatorMemory", calculatorMemory);
    updateMemoryIndicator();
}

document.querySelectorAll("[data-memory]").forEach(function(button) {
    button.addEventListener("click", function() {
        const action = button.dataset.memory;

        if (action === "MC") memoryClear();
        if (action === "MR") memoryRecall();
        if (action === "M+") memoryAdd();
        if (action === "M-") memorySubtract();
    });
});

updateMemoryIndicator();
