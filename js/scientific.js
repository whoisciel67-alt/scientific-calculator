
const scientificFunctions = {
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,

    asin: Math.asin,
    acos: Math.acos,
    atan: Math.atan,
    
    sqrt: Math.sqrt,
    log: Math.log10,
    ln: Math.log,
    abs: Math.abs,

    factorial: function(number) {
        if (!Number.isInteger(number) || number < 0) {
            throw new Error("Invalid factorial");
        }

        if (number > 170) {
            throw new Error("Number too large");
        }

        let result = 1;

        for (let i = 2; i <= number; i++) {
            result *= i;
        }

        return result;
    }
};

const scientificConstants = {
    pi: Math.PI,
    e: Math.E
};
