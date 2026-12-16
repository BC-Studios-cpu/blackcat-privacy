import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface SignaturePadHandle {
  clear: () => void;
  toDataURL: () => string;
  isEmpty: () => boolean;
}

/** Unterschriftsfeld (Maus, Touch, Stift über Pointer Events) */
export const SignaturePad = forwardRef<SignaturePadHandle, { onChange?: (leer: boolean) => void; invalid?: boolean; height?: number }>(
  ({ onChange, invalid, height = 160 }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const wrapRef = useRef<HTMLDivElement>(null);
    const zeichnet = useRef(false);
    const letzter = useRef<{ x: number; y: number } | null>(null);
    const [leer, setLeer] = useState(true);
    const leerRef = useRef(true);

    const grundlinie = useCallback(() => {
      const c = canvasRef.current;
      const ctx = c?.getContext("2d");
      if (!c || !ctx) return;
      const dpr = window.devicePixelRatio || 1;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.restore();
      ctx.strokeStyle = "#C9D3D4";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(16, height - 36);
      ctx.lineTo(c.width / dpr - 16, height - 36);
      ctx.stroke();
    }, [height]);

    const einrichten = useCallback(() => {
      const c = canvasRef.current;
      const w = wrapRef.current;
      if (!c || !w) return;
      const dpr = window.devicePixelRatio || 1;
      const breite = w.clientWidth;
      c.width = Math.round(breite * dpr);
      c.height = Math.round(height * dpr);
      c.style.width = `${breite}px`;
      c.style.height = `${height}px`;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#13262A";
      grundlinie();
      leerRef.current = true;
      setLeer(true);
      onChange?.(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [height, grundlinie]);

    useEffect(() => {
      einrichten();
    }, [einrichten]);

    const pos = (e: React.PointerEvent) => {
      const r = canvasRef.current!.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const start = (e: React.PointerEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      canvasRef.current?.setPointerCapture(e.pointerId);
      zeichnet.current = true;
      const p = pos(e);
      letzter.current = p;
      const ctx = canvasRef.current!.getContext("2d")!;
      ctx.fillStyle = "#13262A";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1, 0, Math.PI * 2);
      ctx.fill();
      if (leerRef.current) { leerRef.current = false; setLeer(false); onChange?.(false); }
    };
    const bewegen = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!zeichnet.current || !letzter.current) return;
      e.preventDefault();
      const ctx = canvasRef.current!.getContext("2d")!;
      const p = pos(e);
      ctx.beginPath();
      ctx.moveTo(letzter.current.x, letzter.current.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      letzter.current = p;
    };
    const ende = () => { zeichnet.current = false; letzter.current = null; };

    useImperativeHandle(ref, () => ({
      clear: einrichten,
      toDataURL: () => canvasRef.current?.toDataURL("image/png") ?? "",
      isEmpty: () => leerRef.current,
    }), [einrichten]);

    return (
      <div ref={wrapRef} className={cn("relative overflow-hidden rounded-md border bg-white", invalid ? "border-bad" : "border-input")}>
        <canvas
          ref={canvasRef}
          aria-label="Unterschriftsfeld"
          className="block touch-none cursor-crosshair"
          onPointerDown={start}
          onPointerMove={bewegen}
          onPointerUp={ende}
          onPointerCancel={ende}
          onPointerLeave={ende}
        />
        {leer && <span className="pointer-events-none absolute left-4 top-3 text-[15px] text-muted-foreground">Hier unterschreiben</span>}
      </div>
    );
  },
);
SignaturePad.displayName = "SignaturePad";
