"use client";
import React, { useRef, useState } from "react";
import { Stage, Layer, Circle, Line } from "react-konva";

const KonvaCanvas = () => {
  const [circles, setCircles] = useState([]);
  const [lines, setLines] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingModeEnabled, setDrawingModeEnabled] = useState(true);
  const [hoveredCircle, setHoveredCircle] = useState(null);
  const [hoveredLine, setHoveredLine] = useState(null);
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

      // Only draw if drawing mode is enabled
      if (drawingModeEnabled) {
        // Start drawing if not already started
        if (!isDrawingRef.current) {
          isDrawingRef.current = true;
          setIsDrawing(true);
          setLines((prevLines) => [
            ...prevLines,
            {
              id: Date.now(),
              points: [
                startPosRef.current.x,
                startPosRef.current.y,
                pos.x,
                pos.y,
              ],
              stroke: "white",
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
    }
  };

  const handleMouseUp = (e) => {
    if (!isDraggingRef.current) {
      // Single click → add circle only if drawing mode is enabled
      if (drawingModeEnabled) {
        const stage = e.target.getStage();
        const pos = stage.getPointerPosition();
        setCircles((prevCircles) => [
          ...prevCircles,
          {
            id: Date.now(),
            x: pos.x,
            y: pos.y,
            radius: 30,
            fill: "transparent",
            stroke: "white",
            strokeWidth: 3,
          },
        ]);
      }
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
      // Ensure all shapes have IDs
      setCircles(
        (data.circles || []).map((c, i) => ({
          ...c,
          id: c.id || Date.now() + i,
        }))
      );
      setLines(
        (data.lines || []).map((l, i) => ({
          ...l,
          id: l.id || Date.now() + i + 10000,
        }))
      );
    };
    reader.readAsText(file);
  };

  const imageUrl =
    "https://images.unsplash.com/photo-1761839257870-06874bda71b5?ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1169";

  return (
    <div>
      <h2>Konva.js Canvas</h2>
      <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
        <button
          onClick={() => setDrawingModeEnabled(!drawingModeEnabled)}
          style={{
            backgroundColor: drawingModeEnabled ? "#4CAF50" : "#f44336",
            color: "white",
            border: "none",
            padding: "8px 16px",
            cursor: "pointer",
          }}
        >
          Drawing Mode: {drawingModeEnabled ? "ON" : "OFF"}
        </button>
        <button onClick={exportToJson}>Export JSON</button>
        <input type="file" accept=".json" onChange={importFromFile} />
      </div>

      <div
        style={{
          position: "relative",
          display: "inline-block",
          marginTop: "10px",
        }}
      >
        {/* Image behind canvas */}
        <img
          src={imageUrl}
          alt="background"
          style={{
            position: "relative",
            objectFit: "cover",
            width: 800,
            height: 600,
            zIndex: 0,
          }}
        />

        {/* Canvas on top - transparent */}
        <Stage
          width={800}
          height={600}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            zIndex: 1,
            border: "1px solid #ccc",
          }}
          ref={stageRef}
        >
          <Layer>
            {circles.map((c, i) => (
              <Circle
                key={c.id || i}
                {...c}
                stroke={hoveredCircle === c.id ? "#ffeb3b" : c.stroke}
                onMouseEnter={() => setHoveredCircle(c.id)}
                onMouseLeave={() => setHoveredCircle(null)}
              />
            ))}

            {lines.map((l, i) => (
              <Line
                key={l.id || i}
                {...l}
                tension={0.5}
                lineCap="round"
                lineJoin="round"
                stroke={hoveredLine === l.id ? "#ffeb3b" : l.stroke}
                onMouseEnter={() => setHoveredLine(l.id)}
                onMouseLeave={() => setHoveredLine(null)}
              />
            ))}
          </Layer>
        </Stage>
      </div>
    </div>
  );
};

export default KonvaCanvas;
