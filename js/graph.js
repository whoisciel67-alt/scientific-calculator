
/* KL-01 GRAPHING ENGINE */

const graphCanvas = document.getElementById("graphCanvas");
const graphExpression = document.getElementById("graphExpression");
const plotButton = document.getElementById("plotGraph");
const graphStatus = document.getElementById("graphStatus");

const zoomInButton = document.getElementById("zoomIn");
const zoomOutButton = document.getElementById("zoomOut");
const resetZoomButton = document.getElementById("resetZoom");

const findXValue = document.getElementById("findXValue");
const findPointButton = document.getElementById("findPointButton");
const coordinateResult = document.getElementById("coordinateResult");

const tableStart = document.getElementById("tableStart");
const tableEnd = document.getElementById("tableEnd");
const generateTableButton = document.getElementById("generateTable");
const valueTableBody = document.querySelector("#valueTable tbody");

if (
    !graphCanvas ||
    !graphExpression ||
    !plotButton ||
    !graphStatus ||
    !zoomInButton ||
    !zoomOutButton ||
    !resetZoomButton
) {
    console.error("KL-01: A graphing HTML element is missing.");
} else {

    const graphContext = graphCanvas.getContext("2d");

    let zoomLevel = 25;
    let originX = graphCanvas.width / 2;
    let originY = graphCanvas.height / 2;

    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;

    let selectedPoint = null;
    let cursorPosition = null;
    let hoverPoint = null;
    let intersectionPoints = [];

    // CREATE SECOND FUNCTION AND INTERSECTION CONTROLS
    // GET EXISTING INTERSECTION ELEMENTS FROM HTML

    const secondInput = document.getElementById("graphExpression2");

    const intersectionButton =
        document.getElementById("findIntersections");

    const intersectionResults =
    document.getElementById("intersectionResults");

    // EVALUATE GRAPH EXPRESSIONS

    function evaluateGraphExpression(expression, xValue) {
        const previousAngleMode = angleMode;

        try {
            angleMode = "RAD";

            const substitutedExpression = expression.replace(
                /x/gi,
                "(" + xValue + ")"
            );

            try {
                return evaluateExpression(substitutedExpression);
            } catch (error) {
                if (error.message === "Math error") {
                    return NaN;
                }

                throw error;
            }

        } finally {
            angleMode = previousAngleMode;
        }
    }

    // CONVERT GRAPH COORDINATES TO PIXELS

    function graphToPixel(x, y) {
        return {
            x: originX + x * zoomLevel,
            y: originY - y * zoomLevel
        };
    }

    // DRAW A POINT

    function drawPoint(point, fillColor, outlineColor) {
        const pixel = graphToPixel(point.x, point.y);

        graphContext.beginPath();
        graphContext.arc(pixel.x, pixel.y, 6, 0, Math.PI * 2);

        graphContext.fillStyle = fillColor;
        graphContext.fill();

        graphContext.strokeStyle = outlineColor;
        graphContext.lineWidth = 2;
        graphContext.stroke();

        graphContext.fillStyle = outlineColor;
        graphContext.font = "bold 12px Arial";
        graphContext.textAlign = "left";
        graphContext.textBaseline = "alphabetic";

        graphContext.fillText(
            `(${point.x.toFixed(2)}, ${point.y.toFixed(2)})`,
            pixel.x + 10,
            pixel.y - 12
        );
    }

    // PLOT ONE FUNCTION

    function plotExpression(expression, color, width, height) {
        if (!expression) return;

        graphContext.beginPath();
        graphContext.strokeStyle = color;
        graphContext.lineWidth = 2.5;

        let drawing = false;
        let previousPixelY = null;

        for (let pixelX = 0; pixelX < width; pixelX++) {
            const x = (pixelX - originX) / zoomLevel;

            try {
                const y = evaluateGraphExpression(expression, x);

                if (!Number.isFinite(y)) {
                    drawing = false;
                    previousPixelY = null;
                    continue;
                }

                const pixelY = originY - y * zoomLevel;

                if (
                    pixelY < -height ||
                    pixelY > height * 2 ||
                    (
                        previousPixelY !== null &&
                        Math.abs(pixelY - previousPixelY) > height
                    )
                ) {
                    drawing = false;
                    previousPixelY = pixelY;
                    continue;
                }

                if (!drawing) {
                    graphContext.moveTo(pixelX, pixelY);
                    drawing = true;
                } else {
                    graphContext.lineTo(pixelX, pixelY);
                }

                previousPixelY = pixelY;

            } catch (error) {
                graphStatus.textContent =
                    "Invalid function: " + error.message;
                return;
            }
        }

        graphContext.stroke();
    }

    // DRAW THE GRAPH

    function drawGraph() {
        const expression = graphExpression.value.trim();
        const secondExpression = secondInput.value.trim();

        const width = graphCanvas.width;
        const height = graphCanvas.height;

        graphContext.clearRect(0, 0, width, height);

        // Background
        graphContext.fillStyle = "#171b20";
        graphContext.fillRect(0, 0, width, height);

        // Grid
        graphContext.strokeStyle = "#303943";
        graphContext.lineWidth = 1;

        const startX = ((originX % zoomLevel) + zoomLevel) % zoomLevel;
        const startY = ((originY % zoomLevel) + zoomLevel) % zoomLevel;

        for (let x = startX; x <= width; x += zoomLevel) {
            graphContext.beginPath();
            graphContext.moveTo(x, 0);
            graphContext.lineTo(x, height);
            graphContext.stroke();
        }

        for (let y = startY; y <= height; y += zoomLevel) {
            graphContext.beginPath();
            graphContext.moveTo(0, y);
            graphContext.lineTo(width, y);
            graphContext.stroke();
        }

        // Axes
        graphContext.strokeStyle = "#aeb6bd";
        graphContext.lineWidth = 2;

        graphContext.beginPath();
        graphContext.moveTo(originX, 0);
        graphContext.lineTo(originX, height);
        graphContext.moveTo(0, originY);
        graphContext.lineTo(width, originY);
        graphContext.stroke();

        // Axis labels
        graphContext.fillStyle = "#ffb5eb";
        graphContext.font = "bold 13px Arial";
        graphContext.textAlign = "left";
        graphContext.textBaseline = "alphabetic";

        graphContext.fillText("x", width - 15, originY - 12);
        graphContext.fillText("y", originX + 10, 15);

        // X-axis numbers
        graphContext.fillStyle = "#c7cbd1";
        graphContext.font = "11px Arial";
        graphContext.textAlign = "center";
        graphContext.textBaseline = "top";

        for (let x = startX; x <= width; x += zoomLevel) {
            const value = (x - originX) / zoomLevel;

            if (Math.abs(value) < 0.001) continue;

            graphContext.fillText(
                Number(value.toFixed(2)),
                x,
                originY + 5
            );
        }

        // Y-axis numbers
        graphContext.textAlign = "right";
        graphContext.textBaseline = "middle";

        for (let y = startY; y <= height; y += zoomLevel) {
            const value = (originY - y) / zoomLevel;

            if (Math.abs(value) < 0.001) continue;

            graphContext.fillText(
                Number(value.toFixed(2)),
                originX - 6,
                y
            );
        }

        // Origin
        graphContext.textAlign = "left";
        graphContext.textBaseline = "top";
        graphContext.fillText("0", originX + 5, originY + 5);

        if (!expression && !secondExpression) {
            graphStatus.textContent = "Enter a function to plot.";
            return;
        }

        // First function
        plotExpression(expression, "#ffb5eb", width, height);

        // Second function
        plotExpression(secondExpression, "#79c8ff", width, height);

        // Cursor crosshair
        if (cursorPosition !== null) {
            graphContext.save();

            graphContext.strokeStyle = "rgba(255,181,235,0.65)";
            graphContext.lineWidth = 1;
            graphContext.setLineDash([5, 5]);

            graphContext.beginPath();
            graphContext.moveTo(cursorPosition.x, 0);
            graphContext.lineTo(cursorPosition.x, height);
            graphContext.moveTo(0, cursorPosition.y);
            graphContext.lineTo(width, cursorPosition.y);
            graphContext.stroke();

            graphContext.restore();
        }

        // Hover point
        if (hoverPoint !== null) {
            drawPoint(hoverPoint, "#ffffff", "#ffb5eb");
        }

        // Selected coordinate
        if (selectedPoint !== null) {
            drawPoint(selectedPoint, "#ffffff", "#ffb5eb");
        }

        // Intersection points
        intersectionPoints.forEach(point => {
            drawPoint(point, "#ffffff", "#79c8ff");
        });

        graphStatus.textContent =
            "Graph plotted. Zoom: " +
            zoomLevel + " px/unit | Angle: RAD";
    }

    // PLOT BUTTON

    function plotFunction() {
        selectedPoint = null;
        hoverPoint = null;
        cursorPosition = null;
        intersectionPoints = [];

        intersectionResults.textContent =
            "Press FIND INTERSECTIONS to calculate.";

        drawGraph();
    }

    plotButton.addEventListener("click", plotFunction);

    graphExpression.addEventListener("keydown", function(event) {
        if (event.key === "Enter") plotFunction();
    });

    secondInput.addEventListener("keydown", function(event) {
        if (event.key === "Enter") plotFunction();
    });

    // ZOOM BUTTONS

    zoomInButton.addEventListener("click", function() {
        zoomLevel = Math.min(zoomLevel * 1.25, 100);
        drawGraph();
    });

    zoomOutButton.addEventListener("click", function() {
        zoomLevel = Math.max(zoomLevel / 1.25, 5);
        drawGraph();
    });

    resetZoomButton.addEventListener("click", function() {
        zoomLevel = 25;
        originX = graphCanvas.width / 2;
        originY = graphCanvas.height / 2;

        selectedPoint = null;
        cursorPosition = null;
        hoverPoint = null;
        intersectionPoints = [];

        drawGraph();
    });

    // FIND Y VALUE

    function findCoordinate() {
        if (!findXValue || !coordinateResult) return;

        const expression = graphExpression.value.trim();
        const inputValue = findXValue.value.trim();
        const x = Number(inputValue);

        if (!expression) {
            coordinateResult.textContent = "Plot a function first.";
            return;
        }

        if (inputValue === "" || !Number.isFinite(x)) {
            coordinateResult.textContent = "Enter a valid x value.";
            return;
        }

        try {
            const y = evaluateGraphExpression(expression, x);

            if (!Number.isFinite(y)) {
                throw new Error("Undefined coordinate");
            }

            selectedPoint = { x, y };

            originX = graphCanvas.width / 2 - x * zoomLevel;
            originY = graphCanvas.height / 2 + y * zoomLevel;

            coordinateResult.textContent =
                `X: ${x.toFixed(4)} | Y: ${y.toFixed(4)}`;

            drawGraph();

        } catch (error) {
            selectedPoint = null;

            coordinateResult.textContent =
                "No valid coordinate at this x value.";

            drawGraph();
        }
    }

    if (findPointButton) {
        findPointButton.addEventListener("click", findCoordinate);
    }

    if (findXValue) {
        findXValue.addEventListener("keydown", function(event) {
            if (event.key === "Enter") findCoordinate();
        });
    }

    // FIND INTERSECTIONS

    function findIntersections() {
        const first = graphExpression.value.trim();
        const second = secondInput.value.trim();

        if (!first || !second) {
            intersectionResults.textContent =
                "Please enter both functions first.";
            return;
        }

        const minX = -originX / zoomLevel;
        const maxX = (graphCanvas.width - originX) / zoomLevel;

        const steps = 4000;
        const foundPoints = [];

        function difference(x) {
            const y1 = evaluateGraphExpression(first, x);
            const y2 = evaluateGraphExpression(second, x);

            if (!Number.isFinite(y1) || !Number.isFinite(y2)) {
                return NaN;
            }

            return y1 - y2;
        }

        try {
            let previousX = minX;
            let previousDifference = difference(previousX);

            for (let i = 1; i <= steps; i++) {
                const currentX =
                    minX + (maxX - minX) * i / steps;

                const currentDifference = difference(currentX);

                if (
                    Number.isFinite(previousDifference) &&
                    Number.isFinite(currentDifference) &&
                    (
                        previousDifference === 0 ||
                        currentDifference === 0 ||
                        previousDifference * currentDifference < 0
                    )
                ) {
                    let low = previousX;
                    let high = currentX;
                    let lowDifference = previousDifference;

                    // Bisection method
                    for (let j = 0; j < 50; j++) {
                        const middle = (low + high) / 2;
                        const middleDifference = difference(middle);

                        if (!Number.isFinite(middleDifference)) break;

                        if (Math.abs(middleDifference) < 0.0000001) {
                            low = middle;
                            high = middle;
                            break;
                        }

                        if (lowDifference * middleDifference <= 0) {
                            high = middle;
                        } else {
                            low = middle;
                            lowDifference = middleDifference;
                        }
                    }

                    const x = (low + high) / 2;
                    const y1 = evaluateGraphExpression(first, x);
                    const y2 = evaluateGraphExpression(second, x);

                    if (
                        Number.isFinite(y1) &&
                        Number.isFinite(y2) &&
                        Math.abs(y1 - y2) < 0.001
                    ) {
                        const point = {
                            x: x,
                            y: (y1 + y2) / 2
                        };

                        const duplicate = foundPoints.some(existing =>
                            Math.abs(existing.x - point.x) < 0.01
                        );

                        if (!duplicate) {
                            foundPoints.push(point);
                        }
                    }
                }

                previousX = currentX;
                previousDifference = currentDifference;
            }

            intersectionPoints = foundPoints;

            if (foundPoints.length === 0) {
                intersectionResults.textContent =
                    "No intersections found in the visible graph range. " +
                    "Note: touching points without crossing may not be detected.";
            } else {
                intersectionResults.textContent =
                    foundPoints.map((point, index) =>
                        `${index + 1}. (${point.x.toFixed(4)}, ` +
                        `${point.y.toFixed(4)})`
                    ).join(" | ");
            }

            drawGraph();

        } catch (error) {
            intersectionPoints = [];

            intersectionResults.textContent =
                "Unable to calculate intersections: " + error.message;

            drawGraph();
        }
    }

    intersectionButton.addEventListener("click", findIntersections);

    // MOUSE WHEEL ZOOM

    graphCanvas.addEventListener("wheel", function(event) {
        event.preventDefault();

        const rect = graphCanvas.getBoundingClientRect();

        const pointerX =
            (event.clientX - rect.left) *
            (graphCanvas.width / rect.width);

        const pointerY =
            (event.clientY - rect.top) *
            (graphCanvas.height / rect.height);

        const oldZoom = zoomLevel;

        const newZoom = event.deltaY < 0
            ? Math.min(oldZoom * 1.15, 100)
            : Math.max(oldZoom / 1.15, 5);

        const ratio = newZoom / oldZoom;

        originX = pointerX - (pointerX - originX) * ratio;
        originY = pointerY - (pointerY - originY) * ratio;

        zoomLevel = newZoom;

        drawGraph();

    }, { passive: false });

    // START DRAGGING

    graphCanvas.addEventListener("pointerdown", function(event) {
        isDragging = true;

        const rect = graphCanvas.getBoundingClientRect();

        lastPointerX =
            (event.clientX - rect.left) *
            (graphCanvas.width / rect.width);

        lastPointerY =
            (event.clientY - rect.top) *
            (graphCanvas.height / rect.height);

        graphCanvas.setPointerCapture(event.pointerId);
        graphCanvas.style.cursor = "grabbing";
    });

    // DRAGGING AND CURSOR MOVEMENT

    graphCanvas.addEventListener("pointermove", function(event) {
        const rect = graphCanvas.getBoundingClientRect();

        const pointerX =
            (event.clientX - rect.left) *
            (graphCanvas.width / rect.width);

        const pointerY =
            (event.clientY - rect.top) *
            (graphCanvas.height / rect.height);

        if (isDragging) {
            originX += pointerX - lastPointerX;
            originY += pointerY - lastPointerY;

            lastPointerX = pointerX;
            lastPointerY = pointerY;

            drawGraph();
            return;
        }

        cursorPosition = {
            x: pointerX,
            y: pointerY
        };

        const x = (pointerX - originX) / zoomLevel;
        const expression = graphExpression.value.trim();

        hoverPoint = null;

        if (expression) {
            try {
                const y = evaluateGraphExpression(expression, x);

                if (Number.isFinite(y)) {
                    hoverPoint = { x, y };

                    graphStatus.textContent =
                        `x: ${x.toFixed(3)} | y: ${y.toFixed(3)}`;
                } else {
                    graphStatus.textContent =
                        `x: ${x.toFixed(3)} | y: undefined`;
                }

            } catch (error) {
                graphStatus.textContent =
                    "Unable to calculate coordinates.";
            }
        }

        drawGraph();
    });

    // CLEAR CROSSHAIR

    graphCanvas.addEventListener("pointerleave", function() {
        if (!isDragging) {
            cursorPosition = null;
            hoverPoint = null;
            drawGraph();
        }
    });

    // STOP DRAGGING

    function stopDragging() {
        isDragging = false;
        graphCanvas.style.cursor = "grab";
    }

    graphCanvas.addEventListener("pointerup", stopDragging);
    graphCanvas.addEventListener("pointercancel", stopDragging);
    graphCanvas.addEventListener("lostpointercapture", stopDragging);

    graphCanvas.style.cursor = "grab";
    graphCanvas.style.touchAction = "none";

    // TABLE OF VALUES

    function generateValueTable() {
        const firstExpression = graphExpression.value.trim();
        const secondExpression = secondInput.value.trim();

        const start = Number(tableStart.value);
        const end = Number(tableEnd.value);

        if (!firstExpression) {
            valueTableBody.innerHTML =
                '<tr><td colspan="3">Enter a first function.</td></tr>';
            return;
        }

        if (
            !Number.isFinite(start) ||
            !Number.isFinite(end) ||
            end < start ||
            end - start > 100
        ) {
            valueTableBody.innerHTML =
                '<tr><td colspan="3">Enter a valid range (maximum 100).</td></tr>';
            return;
        }

        valueTableBody.innerHTML = "";

        for (let x = start; x <= end; x++) {
            const y1 = evaluateGraphExpression(firstExpression, x);

            const y2 = secondExpression
                ? evaluateGraphExpression(secondExpression, x)
                : null;

            const row = document.createElement("tr");

            function formatValue(value) {
                return Number.isFinite(value)
                    ? Number(value.toFixed(6))
                    : "Undefined";
            }

            row.innerHTML = `
                <td>${x}</td>
                <td>${formatValue(y1)}</td>
                <td>${y2 === null ? "—" : formatValue(y2)}</td>
            `;

            valueTableBody.appendChild(row);
        }
    }

    generateTableButton.addEventListener("click", generateValueTable);

    // INITIAL GRAPH

    drawGraph();
}
