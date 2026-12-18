
const testCases = [
    { expression: "2+3*4", expected: 14 },
    { expression: "(2+3)*4", expected: 20 },
    { expression: "10/2", expected: 5 },
    { expression: "2^3", expected: 8 },
    { expression: "sqrt(25)", expected: 5 },
    { expression: "sin(30)", expected: 0.5 },
    { expression: "cos(60)", expected: 0.5 },
    { expression: "log(100)", expected: 2 },
    { expression: "ln(e)", expected: 1 }
];

let passed = 0;
let failed = 0;

console.log("KL-01 CALCULATION TESTS");

testCases.forEach(function(test) {
    try {
        const actual = evaluateExpression(test.expression);
        const success = Math.abs(actual - test.expected) < 1e-9;

        if (success) {
            passed++;
            console.log("PASS:", test.expression, "=", actual);
        } else {
            failed++;
            console.error(
                "FAIL:", test.expression,
                "| Expected:", test.expected,
                "| Received:", actual
            );
        }
    } catch (error) {
        failed++;
        console.error("ERROR:", test.expression, error.message);
    }
});

console.log("-------------------------");
console.log("Passed:", passed);
console.log("Failed:", failed);
