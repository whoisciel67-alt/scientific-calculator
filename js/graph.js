
/* KL-01 GRAPHING ENGINE */

// HTML elements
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

    // Evaluate the graph using radians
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

    // Convert a graph coordinate into canvas pixels
    function graphToPixel(x, y) {
        return {
            x: originX + x * zoomLevel,
            y: originY - y * zoomLevel
        };
    }

    // Draw the graph
    function drawGraph() {
        const expression = graphExpression.value.trim();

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

        // Origin label
        graphContext.textAlign = "left";
        graphContext.textBaseline = "top";
        graphContext.fillText("0", originX + 5, originY + 5);

        if (!expression) {
            graphStatus.textContent = "Enter a function to plot.";
            return;
        }

        // Plot the function
        graphContext.beginPath();
        graphContext.strokeStyle = "#ffb5eb";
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

        // Draw cursor crosshair
        if (cursorPosition !== null) {
            graphContext.save();

            graphContext.strokeStyle = "rgba(255, 181, 235, 0.65)";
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

        // Draw highlighted point under the cursor
        if (hoverPoint !== null) {
            drawPoint(hoverPoint, "#ffffff", "#ffb5eb");
        }

        // Draw the point selected with FIND
        if (selectedPoint !== null) {
            drawPoint(selectedPoint, "#ffffff", "#ffb5eb");
        }

        graphStatus.textContent =
            "Graph plotted. Zoom: " +
            zoomLevel + " px/unit | Angle: RAD";
    }

    // Draw a highlighted coordinate point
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

    // Plot button
    function plotFunction() {
        selectedPoint = null;
        hoverPoint = null;
        cursorPosition = null;

        drawGraph();
    }

    plotButton.addEventListener("click", plotFunction);

    graphExpression.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            plotFunction();
        }
    });

    // Zoom buttons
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

        drawGraph();
    });

    // Find Y using an entered X value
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

            // Center the selected point on the graph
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
            if (event.key === "Enter") {
                findCoordinate();
            }
        });
    }

    // Mouse wheel zoom around cursor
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

    // Start dragging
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

    // Handle dragging and cursor movement
    graphCanvas.addEventListener("pointermove", function(event) {
        const rect = graphCanvas.getBoundingClientRect();

        const pointerX =
            (event.clientX - rect.left) *
            (graphCanvas.width / rect.width);

        const pointerY =
            (event.clientY - rect.top) *
            (graphCanvas.height / rect.height);

        // Move the graph while dragging
        if (isDragging) {
            originX += pointerX - lastPointerX;
            originY += pointerY - lastPointerY;

            lastPointerX = pointerX;
            lastPointerY = pointerY;

            drawGraph();
            return;
        }

        // Update crosshair
        cursorPosition = {
            x: pointerX,
            y: pointerY
        };

        // Calculate the graph coordinates under the cursor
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

    // Clear crosshair when cursor leaves
    graphCanvas.addEventListener("pointerleave", function() {
        if (!isDragging) {
            cursorPosition = null;
            hoverPoint = null;
            drawGraph();
        }
    });

    // Stop dragging
    function stopDragging() {
        isDragging = false;
        graphCanvas.style.cursor = "grab";
    }

    graphCanvas.addEventListener("pointerup", stopDragging);
    graphCanvas.addEventListener("pointercancel", stopDragging);
    graphCanvas.addEventListener("lostpointercapture", stopDragging);

    graphCanvas.style.cursor = "grab";
    graphCanvas.style.touchAction = "none";

    // Initial graph
    drawGraph();
}
