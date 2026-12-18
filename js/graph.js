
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

    //graphs always use radians, regardless of calculator DEG/RAD mode.
    function evaluateGraphExpression(expression, xValue) {
        const previousAngleMode = angleMode;

        try {
            angleMode = "RAD";

            const substitutedExpression = expression.replace(
                /\bx\b/gi,
                "(" + xValue + ")"
            );

            return evaluateExpression(substitutedExpression);
        } finally {
            angleMode = previousAngleMode;
        }
    }

    function drawGraph() {

        const expression = graphExpression.value.trim();

        if (!expression) {
            graphStatus.textContent = "Enter a function first.";
            return;
        }

        const width = graphCanvas.width;
        const height = graphCanvas.height;

        const centerX = width / 2;
        const centerY = height / 2;

        // Background
        graphContext.clearRect(0, 0, width, height);
        graphContext.fillStyle = "#171b20";
        graphContext.fillRect(0, 0, width, height);

        // Grid
        graphContext.strokeStyle = "#303943";
        graphContext.lineWidth = 1;

        for (let x = 0; x <= width; x += zoomLevel) {
            graphContext.beginPath();
            graphContext.moveTo(x, 0);
            graphContext.lineTo(x, height);
            graphContext.stroke();
        }

        for (let y = 0; y <= height; y += zoomLevel) {
            graphContext.beginPath();
            graphContext.moveTo(0, y);
            graphContext.lineTo(width, y);
            graphContext.stroke();
        }

        // Axes
        graphContext.strokeStyle = "#aeb6bd";
        graphContext.lineWidth = 2;

        graphContext.beginPath();
        graphContext.moveTo(centerX, 0);
        graphContext.lineTo(centerX, height);
        graphContext.moveTo(0, centerY);
        graphContext.lineTo(width, centerY);
        graphContext.stroke();

        // Axis labels
        graphContext.fillStyle = "#ffb5eb";
        graphContext.font = "bold 13px Arial";
        graphContext.fillText("x", width - 15, centerY - 12);
        graphContext.fillText("y", centerX + 10, 15);

        // Coordinate numbers
        graphContext.fillStyle = "#c7cbd1";
        graphContext.font = "11px Arial";
        graphContext.textAlign = "center";
        graphContext.textBaseline = "top";

        for (let x = 0; x <= width; x += zoomLevel) {
            const value = (x - centerX) / zoomLevel;

            if (Math.abs(value) < 0.001) continue;

            graphContext.fillText(
                Number(value.toFixed(2)),
                x,
                centerY + 5
            );
        }

        graphContext.textAlign = "right";
        graphContext.textBaseline = "middle";

        for (let y = 0; y <= height; y += zoomLevel) {
            const value = (centerY - y) / zoomLevel;

            if (Math.abs(value) < 0.001) continue;

            graphContext.fillText(
                Number(value.toFixed(2)),
                centerX - 6,
                y
            );
        }

        // Origin
        graphContext.textAlign = "left";
        graphContext.textBaseline = "top";
        graphContext.fillText("0", centerX + 5, centerY + 5);

        // Plot function
        graphContext.beginPath();
        graphContext.strokeStyle = "#ffb5eb";
        graphContext.lineWidth = 2.5;

        let drawing = false;

        for (let pixelX = 0; pixelX < width; pixelX++) {

            const x = (pixelX - centerX) / zoomLevel;

            try {
                const y = evaluateGraphExpression(expression, x);

                if (!Number.isFinite(y)) {
                    drawing = false;
                    continue;
                }

                const pixelY = centerY - y * zoomLevel;

                if (pixelY < -height || pixelY > height * 2) {
                    drawing = false;
                    continue;
                }

                if (!drawing) {
                    graphContext.moveTo(pixelX, pixelY);
                    drawing = true;
                } else {
                    graphContext.lineTo(pixelX, pixelY);
                }

            } catch (error) {
                graphStatus.textContent =
                    "Invalid function: " + error.message;
                return;
            }
        }

        graphContext.stroke();

        graphStatus.textContent =
            "Graph plotted successfully. Angle unit: radians. Zoom: " +
            zoomLevel + " px/unit";
    }

    // Plot button
    plotButton.addEventListener("click", drawGraph);

    // Enter key in graph input
    graphExpression.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            drawGraph();
        }
    });

    // Zoom in
    zoomInButton.addEventListener("click", function() {
        zoomLevel = Math.min(zoomLevel * 1.25, 100);
        drawGraph();
    });

    // Zoom out
    zoomOutButton.addEventListener("click", function() {
        zoomLevel = Math.max(zoomLevel / 1.25, 5);
        drawGraph();
    });

    // Reset zoom
    resetZoomButton.addEventListener("click", function() {
        zoomLevel = 25;
        drawGraph();
    });

}
