import React, { useEffect, useRef, useState } from "react";
import { Canvas, Circle, PencilBrush } from "fabric";

const FabricCanvasWithFileSupport = () => {
  const canvasRef = useRef(null);
  const [canvas, setCanvas] = useState(null);

  useEffect(() => {
    const fabricCanvas = new Canvas(canvasRef.current, {
      width: 800,
      height: 600,
      backgroundColor: "#f3f3f3",
    });

    fabricCanvas.renderAll();

    const brush = new PencilBrush(fabricCanvas);
    brush.width = 5;
    brush.color = "black";
    fabricCanvas.freeDrawingBrush = brush;
    fabricCanvas.isDrawingMode = true;

    let isDragging = false;
    let startPointer = null;

    fabricCanvas.on("mouse:down", (opt) => {
      startPointer = fabricCanvas.getPointer(opt.e);
    });

    fabricCanvas.on("mouse:move", (opt) => {
      if (!startPointer) return;
      const pointer = fabricCanvas.getPointer(opt.e);
      const distance = Math.hypot(
        pointer.x - startPointer.x,
        pointer.y - startPointer.y
      );
      if (distance > 5) {
        isDragging = true;
      }
    });

    fabricCanvas.on("mouse:up", (opt) => {
      if (!isDragging) {
        const pointer = fabricCanvas.getPointer(opt.e);

        const wasDrawing = fabricCanvas.isDrawingMode;
        fabricCanvas.isDrawingMode = false;

        const circle = new Circle({
          left: pointer.x,
          top: pointer.y,
          radius: 30,
          fill: "transparent",
          stroke: "black",
          strokeWidth: 2,
          originX: "center",
          originY: "center",
        });
        fabricCanvas.add(circle);

        setTimeout(() => {
          fabricCanvas.isDrawingMode = wasDrawing;
        }, 10);
      }

      isDragging = false;
      startPointer = null;
    });

    setCanvas(fabricCanvas);

    return () => fabricCanvas.dispose();
  }, []);

  const downloadJson = () => {
    if (!canvas) return;
    const json = JSON.stringify(canvas.toJSON());
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "fabric-canvas.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const importFromFile = (e) => {
    const file = e.target.files[0];
    if (!file || !canvas) return;

    const reader = new FileReader();
    reader.onload = function (f) {
      const content = f.target.result;

      canvas.loadFromJSON(content, () => {
        // Use requestRenderAll to force immediate render
        canvas.requestRenderAll();
        alert("Canvas imported from file!");
      });
    };
    reader.readAsText(file);
  };

  return (
    <div>
      <div className="flex gap-2">
        <button onClick={downloadJson}>Download Canvas as JSON</button>
        <span>or</span>
        <input type="file" accept=".json" onChange={importFromFile} />
      </div>

      <br />
      <canvas ref={canvasRef}></canvas>
    </div>
  );
};

export default FabricCanvasWithFileSupport;
