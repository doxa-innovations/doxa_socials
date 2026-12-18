"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowsClockwise } from "@phosphor-icons/react";

export default function SocialPass() {
  const [back, setBack] = useState(false);
  const [ready, setReady] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pass = useRef<ReturnType<typeof import("./social-scene").createPass> | null>(null);

  useEffect(() => {
    const element = canvas.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const fallback = () => {
      setReady(false);
      pass.current?.dispose();
      pass.current = null;
    };
    element.addEventListener("webglcontextlost", fallback);
    let disposed = false;
    async function mount() {
      fallback();
      if (motion.matches) return;
      try {
        if (!element.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" }))
          return;
        const { createPass, loadPrint } = await import("./social-scene");
        const print = await loadPrint();
        if (disposed || motion.matches || pass.current) return;
        pass.current = createPass(element, print, () => setReady(true));
      } catch {
        // The pre-rendered faces still flip without WebGL.
      }
    }
    void mount();
    motion.addEventListener("change", mount);
    return () => {
      disposed = true;
      element.removeEventListener("webglcontextlost", fallback);
      motion.removeEventListener("change", mount);
      pass.current?.dispose();
    };
  }, []);
  useEffect(() => {
    pass.current?.turn(back);
  }, [back, ready]);

  return (
    <button
      className="social-pass"
      data-ready={ready}
      onClick={() => setBack(!back)}
      aria-label={back ? "Show QR code for the demo" : "Flip card to see example profile"}
    >
      <img
        width="620"
        height="570"
        fetchPriority="high"
        src={back && !ready ? "/pass-back.webp" : "/pass.webp"}
        alt=""
      />
      <canvas ref={canvas} aria-hidden="true" style={{ opacity: ready ? 1 : 0 }} />
      <span>
        <ArrowsClockwise size={17} aria-hidden />
        {back ? "Show QR code" : "Flip card"}
      </span>
    </button>
  );
}
