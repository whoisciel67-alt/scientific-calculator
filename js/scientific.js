
let angleMode = "DEG";

function toRadians(number) {
    return angleMode === "DEG"
        ? number * Math.PI / 180
        : number;
}

function fromRadians(number) {
    return angleMode === "DEG"
        ? number * 180 / Math.PI
        : number;
}

const scientificFunctions = {
    sin: number => Math.sin(toRadians(number)),
    cos: number => Math.cos(toRadians(number)),
    tan: number => Math.tan(toRadians(number)),

    asin: number => fromRadians(Math.asin(number)),
    acos: number => fromRadians(Math.acos(number)),
    atan: number => fromRadians(Math.atan(number)),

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
