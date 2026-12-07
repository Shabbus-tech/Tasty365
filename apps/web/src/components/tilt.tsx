"use client";

import { useRef, type ReactNode } from "react";
import { depth, tiltFor } from "@tasty365/design";

/**
 * A surface that tilts gently toward the pointer in 3D, lifts with a deeper shadow and catches a
 * soft highlight. With a mouse it follows the pointer; with touch or a pen it leans toward the
 * finger while pressed. Children marked `tilt-pop` float above the surface. Keyboard focus on the
 * surrounding link lifts it too. Reduced motion keeps the shadows but drops all movement (CSS).
 */
export function Tilt({ children, className = "", max = depth.tiltDeg }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const aim = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const t = tiltFor(clientX - box.left, clientY - box.top, box.width, box.height, max);
      el.style.setProperty("--rx", `${t.rotateX}deg`);
      el.style.setProperty("--ry", `${t.rotateY}deg`);
      el.style.setProperty("--gx", `${t.glareX}%`);
      el.style.setProperty("--gy", `${t.glareY}%`);
      el.dataset.active = "";
    });
  };
  const settle = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    for (const v of ["--rx", "--ry", "--gx", "--gy"]) el.style.removeProperty(v);
    delete el.dataset.active;
    delete el.dataset.pressed;
  };

  return (
    <div
      ref={ref}
      className={`tilt ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse" || ref.current?.dataset.pressed !== undefined) aim(e);
      }}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse" || !ref.current) return;
        ref.current.dataset.pressed = "";
        aim(e);
      }}
      onPointerUp={(e) => e.pointerType !== "mouse" && settle()}
      onPointerCancel={settle}
      onPointerLeave={settle}
    >
      {children}
    </div>
  );
}
