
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

        graphContext.clearRect(0, 0, width, height);

        // Background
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

        // Function curve
        graphContext.beginPath();
        graphContext.strokeStyle = "#ffb5eb";
        graphContext.lineWidth = 2.5;

        let drawing = false;

        for (let pixelX = 0; pixelX < width; pixelX++) {
            const x = (pixelX - centerX) / zoomLevel;

            try {
                const substitutedExpression = expression.replace(
                    /\bx\b/gi,
                    "(" + x + ")"
                );

                const y = evaluateExpression(substitutedExpression);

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
            "Graph plotted successfully. Zoom: " +
            zoomLevel + " px/unit";
    }

    // Plot
    plotButton.addEventListener("click", drawGraph);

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
