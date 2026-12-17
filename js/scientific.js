
// Scientific calculator functions

let angleMode = "DEG";

// Convert degrees to radians
function toRadians(number) {
    return angleMode === "DEG"
        ? number * Math.PI / 180
        : number;
}

// Convert radians to degrees
function fromRadians(number) {
    return angleMode === "DEG"
        ? number * 180 / Math.PI
        : number;
}

// Scientific functions
const scientificFunctions = {
    sin: number => Math.sin(toRadians(number)),
    cos: number => Math.cos(toRadians(number)),
    tan: number => Math.tan(toRadians(number)),

    asin: number => fromRadians(Math.asin(number)),
    acos: number => fromRadians(Math.acos(number)),
    atan: number => fromRadians(Math.atan(number)),

    sqrt: number => Math.sqrt(number),
    log: number => Math.log10(number),
    ln: number => Math.log(number),
    abs: number => Math.abs(number),

    factorial: function(number) {
        if (!Number.isInteger(number) || number < 0) {
            throw new Error("Factorial requires a non-negative integer");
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

// Mathematical constants
const scientificConstants = {
    pi: Math.PI,
    e: Math.E
};
