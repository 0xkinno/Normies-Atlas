"use client";
import { useEffect, useRef } from "react";

interface Props {
  pixels: string; // 1600-char binary string
  size?: number;
  highlightColor?: string;
}

export default function PixelCanvas({ pixels, size = 200, highlightColor }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || pixels.length !== 1600) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cellSize = size / 40;
    ctx.clearRect(0, 0, size, size);

    for (let i = 0; i < 1600; i++) {
      const row = Math.floor(i / 40);
      const col = i % 40;
      const on = pixels[i] === "1";

      if (on) {
        ctx.fillStyle = highlightColor || "#1C1A17";
      } else {
        ctx.fillStyle = "transparent";
      }

      if (on) {
        ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
      }
    }
  }, [pixels, size, highlightColor]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      style={{ imageRendering: "pixelated", display: "block" }}
    />
  );
}