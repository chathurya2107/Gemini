import React, { useEffect, useRef, useState } from 'react';
import { DrawingStroke, EditorToolMode, StrokePoint } from '../../types/notebook';

interface DrawingCanvasProps {
  width: number;
  height: number;
  zoom: number;
  strokes: DrawingStroke[];
  toolMode: EditorToolMode;
  penColor: string;
  penWidth: number;
  onStrokesChange: (nextStrokes: DrawingStroke[]) => void;
}

function drawSmoothStroke(ctx: CanvasRenderingContext2D, stroke: DrawingStroke) {
  if (stroke.points.length === 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke.color;

  if (stroke.tool === 'highlighter') {
    ctx.globalAlpha = 0.34;
    ctx.lineWidth = Math.max(12, stroke.width * 4.5);
  } else {
    ctx.globalAlpha = 1;
    ctx.lineWidth = stroke.width;
  }

  ctx.beginPath();
  if (stroke.points.length === 1) {
    const p = stroke.points[0];
    ctx.arc(p.x, p.y, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fillStyle = stroke.color;
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
  for (let i = 1; i < stroke.points.length - 1; i++) {
    const midX = (stroke.points[i].x + stroke.points[i + 1].x) / 2;
    const midY = (stroke.points[i].y + stroke.points[i + 1].y) / 2;
    ctx.quadraticCurveTo(stroke.points[i].x, stroke.points[i].y, midX, midY);
  }
  const last = stroke.points[stroke.points.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
  ctx.restore();
}

function distToSegment(p: StrokePoint, v: StrokePoint, w: StrokePoint): number {
  const l2 = (v.x - w.x) ** 2 + (v.y - w.y) ** 2;
  if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
  let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (v.x + t * (w.x - v.x)), p.y - (v.y + t * (w.y - v.y)));
}

function strokeHitsPoint(stroke: DrawingStroke, pt: StrokePoint, radius: number): boolean {
  const threshold = radius + (stroke.tool === 'highlighter' ? stroke.width * 2 : stroke.width / 2);
  if (stroke.points.length === 1) {
    return Math.hypot(pt.x - stroke.points[0].x, pt.y - stroke.points[0].y) <= threshold;
  }
  for (let i = 0; i < stroke.points.length - 1; i++) {
    if (distToSegment(pt, stroke.points[i], stroke.points[i + 1]) <= threshold) {
      return true;
    }
  }
  return false;
}

export const DrawingCanvas: React.FC<DrawingCanvasProps> = ({
  width,
  height,
  zoom,
  strokes,
  toolMode,
  penColor,
  penWidth,
  onStrokesChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeStrokeRef = useRef<DrawingStroke | null>(null);
  const workingStrokesRef = useRef<DrawingStroke[]>(strokes);
  const isDrawingRef = useRef(false);
  const erasedAnyRef = useRef(false);
  const [cursorPos, setCursorPos] = useState<StrokePoint | null>(null);

  const isInteractive = toolMode === 'pen' || toolMode === 'highlighter' || toolMode === 'eraser';

  useEffect(() => {
    if (!isDrawingRef.current) {
      workingStrokesRef.current = strokes;
      redraw();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strokes, width, height]);

  const redraw = (liveStroke?: DrawingStroke | null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    for (const s of workingStrokesRef.current) {
      drawSmoothStroke(ctx, s);
    }
    if (liveStroke) {
      drawSmoothStroke(ctx, liveStroke);
    }
    ctx.restore();
  };

  const getCanonicalPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / zoom,
      y: (e.clientY - rect.top) / zoom,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isInteractive) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanonicalPoint(e);
    isDrawingRef.current = true;

    if (toolMode === 'eraser') {
      erasedAnyRef.current = false;
      const beforeLen = workingStrokesRef.current.length;
      const filtered = workingStrokesRef.current.filter((s) => !strokeHitsPoint(s, pt, 14));
      if (filtered.length !== beforeLen) {
        workingStrokesRef.current = filtered;
        erasedAnyRef.current = true;
        redraw();
      }
      setCursorPos(pt);
      return;
    }

    const newStroke: DrawingStroke = {
      id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      tool: toolMode === 'highlighter' ? 'highlighter' : 'pen',
      color: penColor,
      width: penWidth,
      points: [pt],
    };
    activeStrokeRef.current = newStroke;
    redraw(newStroke);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isInteractive) return;
    const pt = getCanonicalPoint(e);
    if (toolMode === 'eraser') {
      setCursorPos(pt);
    }
    if (!isDrawingRef.current) return;

    if (toolMode === 'eraser') {
      const beforeLen = workingStrokesRef.current.length;
      const filtered = workingStrokesRef.current.filter((s) => !strokeHitsPoint(s, pt, 14));
      if (filtered.length !== beforeLen) {
        workingStrokesRef.current = filtered;
        erasedAnyRef.current = true;
        redraw();
      }
      return;
    }

    const active = activeStrokeRef.current;
    if (!active) return;
    const prev = active.points[active.points.length - 1];
    if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 1.5) {
      active.points.push(pt);
      redraw(active);
    }
  };

  const finishPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if not captured
    }

    if (toolMode === 'eraser') {
      if (erasedAnyRef.current) {
        onStrokesChange([...workingStrokesRef.current]);
      }
      erasedAnyRef.current = false;
      return;
    }

    const active = activeStrokeRef.current;
    activeStrokeRef.current = null;
    if (active && active.points.length > 0) {
      const next = [...workingStrokesRef.current, active];
      workingStrokesRef.current = next;
      redraw();
      onStrokesChange(next);
    }
  };

  return (
    <div
      className={`absolute inset-0 z-20 ${
        isInteractive ? 'pointer-events-auto touch-none' : 'pointer-events-none'
      }`}
    >
      <canvas
        ref={canvasRef}
        style={{ width: `${width}px`, height: `${height}px` }}
        className={`block ${
          toolMode === 'eraser'
            ? 'cursor-none'
            : toolMode === 'pen' || toolMode === 'highlighter'
            ? 'cursor-crosshair'
            : ''
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointer}
        onPointerCancel={finishPointer}
        onPointerLeave={() => setCursorPos(null)}
      />
      {toolMode === 'eraser' && cursorPos && (
        <div
          className="pointer-events-none absolute rounded-full border-2 border-rose-500/80 bg-white/50 shadow-sm"
          style={{
            width: 28,
            height: 28,
            left: cursorPos.x - 14,
            top: cursorPos.y - 14,
          }}
        />
      )}
    </div>
  );
};
