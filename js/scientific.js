window.scientificFunctions = {
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,

    asin: Math.asin,
    acos: Math.cos,
    atan: Math.atan,

    sqrt: Math.sqrt,
    log: Math.log10,
    ln: Math.log,
    abs: Math.abs,

    factorial: function(number) {
        if (!Number.isInteger(number) || number < 0) {
            throw new Error("Factorial needs a non-negative integer");
        }

        if (number > 170) {
            throw new Error("Number is too large");
        }

        let result = 1;

        for (let i = 2; i <= number; i++) {
            result *= i;
        }

        return result;
    }
};

window.scientificConstants = {
    pi: Math.PI,
    e: Math.E
};