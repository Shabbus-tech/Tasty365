"use client";

import { useEffect, useRef, useState } from "react";
import { clockAt, scrollProgress, skyAt, stopAt } from "@tasty365/design";
import type { World } from "./world";

/** WebGL available? (Old devices, some privacy modes and headless browsers without a GPU say no.) */
function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * The 3D world behind the home page (D34). A fixed full-screen canvas that the page scrolls over:
 * scrolling flies the camera from a sunrise thali to dinner under the stars, and a small clock
 * shows the time of day. three.js loads only on this page, after the content. Purely decorative:
 * hidden from screen readers, no pointer events. Without WebGL the sky colours still change.
 */
export function FoodWorld() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const root = document.documentElement;
    let world: World | null = null;
    let disposed = false;

    const progress = () => scrollProgress(window.scrollY, root.scrollHeight, window.innerHeight);
    const update = () => {
      const p = progress();
      world?.setProgress(p);
      // Page background follows the sky, so edges and overscroll match the 3D world.
      root.style.setProperty("--world-sky", skyAt(p).sky);
      const hud = hudRef.current;
      if (hud) {
        hud.querySelector("[data-clock]")!.textContent = clockAt(p);
        hud.querySelector("[data-stop]")!.textContent = stopAt(p).label;
      }
    };
    const onResize = () => {
      world?.resize(window.innerWidth, window.innerHeight);
      update();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      world?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer, { passive: true });

    if (hasWebGL()) {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const lowPower = window.matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
      import("./world")
        .then(({ createWorld }) => {
          if (disposed) return;
          world = createWorld(canvas, { reducedMotion, lowPower });
          onResize();
          setReady(true);
        })
        .catch(() => {
          /* stay on the plain sky colour */
        });
    }

    return () => {
      disposed = true;
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      world?.dispose();
      root.style.removeProperty("--world-sky");
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden className={`food-world ${ready ? "is-ready" : ""}`} />
      <div ref={hudRef} aria-hidden className="world-hud">
        <span data-clock>7:00 am</span>
        <span data-stop>Morning thali</span>
      </div>
    </>
  );
}
