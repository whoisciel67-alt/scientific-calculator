
/* KL-01 GRAPHING ENGINE */

const graphCanvas = document.getElementById("graphCanvas");
const graphExpression = document.getElementById("graphExpression");
const plotButton = document.getElementById("plotGraph");
const graphStatus = document.getElementById("graphStatus");

if (!graphCanvas || !graphExpression || !plotButton || !graphStatus) {
    console.error("Graphing error: Missing HTML elements.");
} else {
    const graphContext = graphCanvas.getContext("2d");

    function drawGraph() {
        const expression = graphExpression.value.trim();

        if (!expression) {
            graphStatus.textContent = "Enter a function first.";
            return;
        }

        if (typeof evaluateExpression !== "function") {
            graphStatus.textContent = "Calculator parser not loaded.";
            return;
        }

        const width = graphCanvas.width;
        const height = graphCanvas.height;

        const scale = 25;
        const centerX = width / 2;
        const centerY = height / 2;

        // Draw background
        graphContext.clearRect(0, 0, width, height);
        graphContext.fillStyle = "#171b20";
        graphContext.fillRect(0, 0, width, height);

        // Draw grid
        graphContext.strokeStyle = "#303943";
        graphContext.lineWidth = 1;

        for (let x = 0; x <= width; x += scale) {
            graphContext.beginPath();
            graphContext.moveTo(x, 0);
            graphContext.lineTo(x, height);
            graphContext.stroke();
        }

        for (let y = 0; y <= height; y += scale) {
            graphContext.beginPath();
            graphContext.moveTo(0, y);
            graphContext.lineTo(width, y);
            graphContext.stroke();
        }

        // Draw axes
        graphContext.strokeStyle = "#aeb6bd";
        graphContext.lineWidth = 2;

        graphContext.beginPath();
        graphContext.moveTo(centerX, 0);
        graphContext.lineTo(centerX, height);
        graphContext.moveTo(0, centerY);
        graphContext.lineTo(width, centerY);
        graphContext.stroke();

        // Plot function
        graphContext.beginPath();
        graphContext.strokeStyle = "#ffb5eb";
        graphContext.lineWidth = 2.5;

        let drawing = false;

        for (let pixelX = 0; pixelX < width; pixelX++) {
            const x = (pixelX - centerX) / scale;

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

                const pixelY = centerY - y * scale;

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
        graphStatus.textContent = "Graph plotted successfully.";
    }

    plotButton.addEventListener("click", drawGraph);

    graphExpression.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            drawGraph();
        }
    });
}
