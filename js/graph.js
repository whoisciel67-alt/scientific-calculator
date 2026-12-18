
/* KL-01 GRAPHING ENGINE */

const graphCanvas = document.getElementById("graphCanvas");
const graphExpression = document.getElementById("graphExpression");
const plotButton = document.getElementById("plotGraph");
const graphStatus = document.getElementById("graphStatus");

const zoomInButton = document.getElementById("zoomIn");
const zoomOutButton = document.getElementById("zoomOut");
const resetZoomButton = document.getElementById("resetZoom");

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

    // Graphs always use radians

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


    // Draw graph
    function drawGraph() {

        const expression = graphExpression.value.trim();

        const width = graphCanvas.width;
        const height = graphCanvas.height;

        graphContext.clearRect(0, 0, width, height);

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
        graphContext.fillText("x", width - 15, originY - 12);
        graphContext.fillText("y", originX + 10, 15);

        // X coordinates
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

        // Y coordinates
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

        if (!expression) {
            graphStatus.textContent = "Enter a function to plot.";
            return;
        }

        // Plot function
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
                    (previousPixelY !== null &&
                    Math.abs(pixelY - previousPixelY) > height)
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

        graphStatus.textContent =
            "Graph plotted. Zoom: " +
            zoomLevel + " px/unit | Angle: RAD";
    }

    // Plot button
    plotButton.addEventListener("click", drawGraph);

    graphExpression.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            drawGraph();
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
        drawGraph();
    });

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

    // Move graph
    graphCanvas.addEventListener("pointermove", function(event) {
        if (!isDragging) return;

        const rect = graphCanvas.getBoundingClientRect();

        const pointerX =
            (event.clientX - rect.left) *
            (graphCanvas.width / rect.width);

        const pointerY =
            (event.clientY - rect.top) *
            (graphCanvas.height / rect.height);

        originX += pointerX - lastPointerX;
        originY += pointerY - lastPointerY;

        lastPointerX = pointerX;
        lastPointerY = pointerY;

        drawGraph();
    });

    // Display live coordinates when hovering over the graph
    graphCanvas.addEventListener("pointermove", function(event) {
        if (isDragging) return;

        const rect = graphCanvas.getBoundingClientRect();

        const pointerX =
            (event.clientX - rect.left) *
            (graphCanvas.width / rect.width);

        const x = (pointerX - originX) / zoomLevel;

        const expression = graphExpression.value.trim();

        if (!expression) return;

        try {
            const y = evaluateGraphExpression(expression, x);

            if (!Number.isFinite(y)) {
                graphStatus.textContent =
                    `x: $(x.toFixed(3)} | y: undefined`;
                return;
            }

            graphStatus.textContent =
            `x: ${x.toFixed(3)} | y: ${y.toFixed(3)}`;
        } catch (error) {
            graphStatus.textContent = "Unable to calculate coordinates."
        }

    });

    // Restore graph status when mouse leaves
    graphCanvas.addEventListener("pointerleave", function() {
        if (!isDragging) {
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
