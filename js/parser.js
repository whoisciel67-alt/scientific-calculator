
function tokenize(expression) {
    const tokens = [];
    const pattern = /\s*([0-9]+(?:\.[0-9]*)?|\.[0-9]+|[()+\-*/^])/gy;

    let position = 0;

    while (position < expression.length) {
        pattern.lastIndex = position;
        const match = pattern.exec(expression);

        if (!match) {
            throw new Error("Invalid expression");
        }

        tokens.push(match[1]);
        position = pattern.lastIndex;
    }

    return tokens;
}

function parseExpression(tokens) {
    let position = 0;

    function peek() {
        return tokens[position];
    }

    function consume() {
        return tokens[position++];
    }

    function primary() {
        if (peek() === "(") {
            consume();

            const value = addSubtract();

            if (consume() !== ")") {
                throw new Error("Missing closing bracket");
            }

            return value;
        }

        if (peek() === "-") {
            consume();
            return -primary();
        }

        if (peek() === "+") {
            consume();
            return primary();
        }

        const number = Number(consume());

        if (!Number.isFinite(number)) {
            throw new Error("Invalid number");
        }

        return number;
    }

    function power() {
        const base = primary();

        if (peek() === "^") {
            consume();
            return Math.pow(base, power());
        }

        return base;
    }

    function multiplyDivide() {
        let value = power();

        while (peek() === "*" || peek() === "/") {
            const operator = consume();
            const next = power();

            value = operator === "*"
                ? value * next
                : value / next;
        }

        return value;
    }

    function addSubtract() {
        let value = multiplyDivide();

        while (peek() === "+" || peek() === "-") {
            const operator = consume();
            const next = multiplyDivide();

            value = operator === "+"
                ? value + next
                : value - next;
        }

        return value;
    }

    const result = addSubtract();

    if (position < tokens.length) {
        throw new Error("Unexpected input");
    }

    if (!Number.isFinite(result)) {
        throw new Error("Invalid result");
    }

    return result;
}

function evaluateExpression(expression) {
    const tokens = tokenize(expression);
    return parseExpression(tokens);
}
