"use client";
import React, { useRef, useState } from "react";
import { Stage, Layer, Circle, Line } from "react-konva";

const KonvaCanvas = () => {
  const [circles, setCircles] = useState([]);
  const [lines, setLines] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const stageRef = useRef(null);
  const startPosRef = useRef(null);
  const isDraggingRef = useRef(false);
  const isDrawingRef = useRef(false);

  const handleMouseDown = (e) => {
    const stage = e.target.getStage();
    const pos = stage.getPointerPosition();

    startPosRef.current = pos;
    isDraggingRef.current = false;
    isDrawingRef.current = false;
    setIsDrawing(false);
  };

  const handleMouseMove = (e) => {
    if (!startPosRef.current) return;

    const stage = e.target.getStage();
    const pos = stage.getPointerPosition();

    // Check if dragging (movement > 5px)
    const distance = Math.hypot(
      pos.x - startPosRef.current.x,
      pos.y - startPosRef.current.y
    );

    if (distance > 5) {
      isDraggingRef.current = true;

      // Start drawing if not already started
      if (!isDrawingRef.current) {
        isDrawingRef.current = true;
        setIsDrawing(true);
        setLines((prevLines) => [
          ...prevLines,
          {
            points: [
              startPosRef.current.x,
              startPosRef.current.y,
              pos.x,
              pos.y,
            ],
            stroke: "black",
            strokeWidth: 5,
          },
        ]);
      } else {
        // Continue drawing
        setLines((prevLines) => {
          const newLines = [...prevLines];
          const lastLine = newLines[newLines.length - 1];
          if (lastLine) {
            lastLine.points = lastLine.points.concat([pos.x, pos.y]);
          }
          return newLines;
        });
      }
    }
  };

  const handleMouseUp = (e) => {
    if (!isDraggingRef.current) {
      // Single click → add circle
      const stage = e.target.getStage();
      const pos = stage.getPointerPosition();
      setCircles((prevCircles) => [
        ...prevCircles,
        {
          x: pos.x,
          y: pos.y,
          radius: 30,
          fill: "transparent",
          stroke: "black",
          strokeWidth: 2,
        },
      ]);
    }

    setIsDrawing(false);
    isDrawingRef.current = false;
    startPosRef.current = null;
    isDraggingRef.current = false;
  };

  const exportToJson = () => {
    const data = {
      circles,
      lines,
    };
    const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "konva-canvas.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const importFromFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const data = JSON.parse(event.target.result);
      setCircles(data.circles || []);
      setLines(data.lines || []);
    };
    reader.readAsText(file);
  };

  return (
    <div>
      <h2>Konva.js Canvas</h2>
      <button onClick={exportToJson}>Export JSON</button>
      <input type="file" accept=".json" onChange={importFromFile} />

      <Stage
        width={800}
        height={600}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        style={{
          border: "1px solid #ccc",
          marginTop: "10px",
          backgroundColor: "#f3f3f3",
        }}
        ref={stageRef}
      >
        <Layer>
          {circles.map((c, i) => (
            <Circle key={i} {...c} />
          ))}

          {lines.map((l, i) => (
            <Line
              key={i}
              {...l}
              tension={0.5}
              lineCap="round"
              lineJoin="round"
            />
          ))}
        </Layer>
      </Stage>
    </div>
  );
};

export default KonvaCanvas;
