
function tokenize(expression) {
    const tokens = [];
    const pattern = /\s*(?:(\d+(?:\.\d*)?|\.\d+)|([a-zA-Z]+)|([()+\-*/^!,]))/y;

    let position = 0;

    while (position < expression.length) {
        if (expression.slice(position).trim() === "") {
            break;
        }

        pattern.lastIndex = position;
        const match = pattern.exec(expression);

        if (!match) {
            throw new Error("Invalid expression");
        }

        tokens.push(match[1] || match[2] || match[3]);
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
        const token = consume();

        if (token === "(") {
            const value = addSubtract();

            if (consume() !== ")") {
                throw new Error("Missing closing bracket");
            }

            return value;
        }

        if (!isNaN(Number(token)) && token !== null) {
            return Number(token);
        }

        if (/^[a-zA-Z]+$/.test(token || "")) {
            const name = token.toLowerCase();

            if (name in window.scientificConstants) {
                return window.scientificConstants[name];
            }

            if (typeof window.scientificFunctions[name] === "function") {
                if (consume() !== "(") {
                    throw new Error("Function needs parentheses");
                }

                const argument = addSubtract();

                if (consume() !== ")") {
                    throw new Error("Missing closing bracket");
                }

                return window.scientificFunctions[name](argument);
            }
        }

        throw new Error("Unexpected value");
    }

    function factorial() {
        let value = primary();

        while (peek() === "!") {
            consume();
            value = window.scientificFunctions.factorial(value);
        }

        return value;
    }

    function power() {
        const base = factorial();

        if (peek() === "^") {
            consume();
            return Math.pow(base, unary());
        }

        return base;
    }

    function unary() {
        if (peek() === "-") {
            consume();
            return -unary();
        }

        if (peek() === "+") {
            consume();
            return unary();
        }

        return power();
    }

    function multiplyDivide() {
        let value = unary();

        while (peek() === "*" || peek() === "/") {
            const operator = consume();
            const next = unary();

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
        throw new Error("Invalid calculation");
    }

    return result;
}

function evaluateExpression(expression) {
    const tokens = tokenize(expression);
    return parseExpression(tokens);
}
