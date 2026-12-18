
function tokenize(expression) {
    const pattern = /\s*(?:(\d+(?:\.\d*)?|\.\d+)|([a-zA-Z]+)|([()+\-*/^!,]))/y;

    const tokens = [];
    let position = 0;

    while (position < expression.length) {
        if (expression.slice(position).trim() === "") break;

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

function evaluateExpression(expression) {
    const tokens = tokenize(expression);
    let position = 0;

    function peek() {
        return tokens[position];
    }

    function consume() {
        return tokens[position++];
    }

    function startsPrimary(token) {
        if (token === undefined) return false;

        return (
            token === "(" ||
            !isNaN(Number(token)) ||
            /^[a-zA-Z]+$/.test(token)
        );
    }

    function expressionRule() {
        let value = term();

        while (peek() === "+" || peek() === "-") {
            const operator = consume();
            const next = term();

            value = operator === "+"
                ? value + next
                : value - next;
        }

        return value;
    }

    function term() {
        let value = unary();

        while (
            peek() === "*" ||
            peek() === "/" ||
            startsPrimary(peek())
        ) {
            let operator = "*";

            if (peek() === "*" || peek() === "/") {
                operator = consume();
            }

            const next = unary();

            value = operator === "/"
                ? value / next
                : value * next;
        }

        return value;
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

    function power() {
        const base = postfix();

        if (peek() === "^") {
            consume();
            return Math.pow(base, unary());
        }

        return base;
    }

    function postfix() {
        let value = primary();

        while (peek() === "!") {
            consume();
            value = scientificFunctions.factorial(value);
        }

        return value;
    }

    function primary() {
        const token = consume();

        if (token === undefined) {
            throw new Error("Unexpected end of expression");
        }

        if (token === "(") {
            const value = expressionRule();

            if (consume() !== ")") {
                throw new Error("Missing closing bracket");
            }

            return value;
        }

        if (token === ")") {
            throw new Error("Unexpected closing bracket");
        }

        if (!isNaN(Number(token))) {
            return Number(token);
        }

        const name = token.toLowerCase();

        if (
            Object.prototype.hasOwnProperty.call(
                scientificConstants,
                name
            )
        ) {
            return scientificConstants[name];
        }

        if (
            Object.prototype.hasOwnProperty.call(
                scientificFunctions,
                name
            )
        ) {
            if (consume() !== "(") {
                throw new Error("Function needs parentheses");
            }

            const argument = expressionRule();

            if (consume() !== ")") {
                throw new Error("Missing closing bracket");
            }

            return scientificFunctions[name](argument);
        }

        throw new Error("Unknown function or value: " + token);
    }

    const result = expressionRule();

    if (position !== tokens.length) {
        throw new Error("Unexpected token: " + peek());
    }

    if (!Number.isFinite(result)) {
        throw new Error("Math error");
    }

    return result;
}
