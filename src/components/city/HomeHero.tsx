"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { BLOCK, BOUNDS, WATER_Z, blocks, markers, type MarkerId } from "./layout";
import { resetCar, useNearby, world } from "./store";

const CityScene = dynamic(() => import("./CityScene"), {
  ssr: false,
  loading: () => <LoadingScreen />,
});

function LoadingScreen() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-gradient-to-b from-[#ff7a3d] via-[#ff3ea5] to-[#2a1240]">
      <p className="display text-3xl text-night">
        Loading city<span className="blink">…</span>
      </p>
    </div>
  );
}

/* ───────────── minimap (rotates with the car, like it should) */

function Minimap() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const S = cv.width;
    const scale = S / 110; // world units visible across
    let raf = 0;
    const draw = () => {
      const c = world.car;
      ctx.save();
      ctx.clearRect(0, 0, S, S);
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "#3a3250";
      ctx.fillRect(0, 0, S, S);
      ctx.translate(S / 2, S / 2);
      ctx.rotate(c.heading - Math.PI);
      ctx.scale(scale, scale);
      ctx.translate(-c.x, -c.z);
      // water
      ctx.fillStyle = "#1d4d6b";
      ctx.fillRect(-400, WATER_Z, 800, 400);
      // out of bounds
      ctx.fillStyle = "#1b1626";
      ctx.fillRect(-400, -400, 800, 400 - BOUNDS);
      for (const b of blocks) {
        if (b.kind === "plaza") continue;
        ctx.fillStyle = b.kind === "park" ? "#2f6b4c" : "#1b1626";
        ctx.fillRect(b.x - BLOCK / 2, b.z - BLOCK / 2, BLOCK, BLOCK);
      }
      for (const m of markers) {
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.z, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
      ctx.restore();
      // player arrow (always pointing up)
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(S / 2, S / 2 - 9);
      ctx.lineTo(S / 2 + 7, S / 2 + 7);
      ctx.lineTo(S / 2, S / 2 + 3);
      ctx.lineTo(S / 2 - 7, S / 2 + 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div className="rounded-full border-4 border-black shadow-[4px_4px_0_#000] overflow-hidden">
      <canvas ref={ref} width={150} height={150} className="block w-[120px] h-[120px] md:w-[150px] md:h-[150px]" aria-label="minimap" />
    </div>
  );
}

function Speedo() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (ref.current) ref.current.textContent = String(Math.round(Math.abs(world.car.speed) * 3.6)).padStart(3, "0");
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div className="hud px-3 py-1 text-right">
      <span ref={ref} className="display text-4xl text-teal">000</span>
      <span className="font-mono text-xs text-muted ml-1">km/h</span>
    </div>
  );
}

/* ───────────── touch controls */

function TouchPad() {
  const bind = (key: keyof typeof world.input) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      world.input[key] = true;
    },
    onPointerUp: () => (world.input[key] = false),
    onPointerCancel: () => (world.input[key] = false),
    onPointerLeave: () => (world.input[key] = false),
  });
  const btn = "grid h-16 w-16 place-items-center rounded-full bg-black/50 border-2 border-white/30 text-2xl text-white select-none touch-none active:bg-pink/60";
  return (
    <div className="pointer-events-auto absolute inset-x-0 bottom-4 flex justify-between px-4 md:hidden">
      <div className="flex gap-3">
        <button className={btn} {...bind("left")} aria-label="steer left">◀</button>
        <button className={btn} {...bind("right")} aria-label="steer right">▶</button>
      </div>
      <div className="flex gap-3">
        <button className={btn} {...bind("down")} aria-label="reverse">▼</button>
        <button className={btn} {...bind("up")} aria-label="accelerate">▲</button>
      </div>
    </div>
  );
}

/* ───────────── hero */

export default function HomeHero({ name, tagline }: { name: string; tagline: string }) {
  const router = useRouter();
  const [driving, setDriving] = useState(false);
  const [visible, setVisible] = useState(true);
  const nearby = useNearby();
  const rootRef = useRef<HTMLDivElement>(null);
  const nearMarker = markers.find((m) => m.id === nearby);

  const enter = useCallback(
    (id: MarkerId) => {
      const m = markers.find((m) => m.id === id);
      if (m) router.push(m.href);
    },
    [router],
  );

  const start = () => {
    resetCar();
    world.driving = true;
    setDriving(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const stop = useCallback(() => {
    world.driving = false;
    Object.keys(world.input).forEach((k) => (world.input[k as keyof typeof world.input] = false));
    setDriving(false);
  }, []);

  // keyboard
  useEffect(() => {
    if (!driving) return;
    const map: Record<string, keyof typeof world.input> = {
      KeyW: "up", ArrowUp: "up", KeyS: "down", ArrowDown: "down",
      KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", Space: "brake",
    };
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input,textarea")) return;
      const k = map[e.code];
      if (k) {
        world.input[k] = true;
        e.preventDefault();
      }
      if ((e.code === "KeyE" || e.code === "Enter") && world.nearby) enter(world.nearby);
      if (e.code === "Escape") stop();
    };
    const up = (e: KeyboardEvent) => {
      const k = map[e.code];
      if (k) world.input[k] = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [driving, enter, stop]);

  // pause rendering when scrolled away
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    if (rootRef.current) io.observe(rootRef.current);
    return () => io.disconnect();
  }, []);

  // stop driving when leaving the page
  useEffect(() => () => {
    world.driving = false;
  }, []);

  return (
    <section ref={rootRef} className="relative h-[calc(100svh-58px)] min-h-[520px] overflow-hidden bg-[#1a0b2e]" aria-label="3D city map">
      <div className="absolute inset-0">
        <CityScene onEnter={enter} active={visible} />
      </div>
      <div className="scanlines absolute inset-0" />

      {/* Title screen */}
      {!driving && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-4 text-center bg-gradient-to-t from-night/90 via-night/30 to-transparent">
          <p className="font-tag text-gold text-xl md:text-2xl -rotate-3">{tagline}</p>
          <h1 className="display title-stroke leading-[0.85] mt-2">
            <span className="block text-[18vw] md:text-[9.5rem] text-ink">Lion City</span>
            <span className="block text-[13vw] md:text-[6.5rem] sunset-text" style={{ WebkitTextStroke: "0", textShadow: "none", filter: "drop-shadow(5px 5px 0 #0c0614)" }}>
              Stories
            </span>
          </h1>
          <p className="mt-4 font-mono text-sm md:text-base uppercase tracking-[0.25em] text-ink/90">
            starring <span className="text-pink font-bold">{name}</span>
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button onClick={start} className="btn bg-pink text-night px-7 py-3 text-2xl">
              ▶ Drive around
            </button>
            <a href="#menu" className="btn bg-ink text-night px-7 py-3 text-2xl">
              Just let me read
            </a>
          </div>
          <p className="mt-5 text-sm text-muted max-w-md">
            WASD / arrow keys to drive · <b className="text-ink">E</b> to enter a mission · on a phone? there are touch buttons. or tap any
            sign on the map.
          </p>
        </div>
      )}

      {/* In-game HUD */}
      {driving && (
        <div className="pointer-events-none absolute inset-0 z-20">
          <div className="absolute top-3 right-3 flex flex-col items-end gap-2">
            <div className="hud px-3 py-1 text-right">
              <span className="text-gold text-2xl tracking-tight">★★★★★</span>
            </div>
            <div className="hud px-3 py-1">
              <span className="display text-3xl text-lime">4.19</span>
              <span className="font-mono text-xs text-muted ml-1">CGPA</span>
            </div>
          </div>
          <div className="absolute top-3 left-3 pointer-events-auto flex gap-2">
            <button onClick={stop} className="btn bg-ink text-night px-3 py-1 text-base">
              ✕ Exit
            </button>
            <a href="#menu" onClick={stop} className="btn bg-gold text-night px-3 py-1 text-base">
              Menu
            </a>
          </div>
          <div className="absolute left-3 bottom-24 md:bottom-4">
            <Minimap />
          </div>
          <div className="absolute right-3 bottom-24 md:bottom-4">
            <Speedo />
          </div>
          <p className="hidden md:block absolute bottom-4 left-1/2 -translate-x-1/2 font-mono text-xs text-ink/70 bg-black/40 px-2 py-1">
            WASD/arrows drive · space brake · E enter · esc exit
          </p>

          {nearMarker && (
            <div className="absolute top-20 left-1/2 -translate-x-1/2 pointer-events-auto pop-in" key={nearMarker.id}>
              <button
                onClick={() => enter(nearMarker.id)}
                className="hud px-5 py-3 text-left border-black shadow-[5px_5px_0_#000]"
                style={{ borderColor: nearMarker.color }}
              >
                <span className="block font-mono text-xs uppercase tracking-widest text-muted">mission available</span>
                <span className="display block text-3xl" style={{ color: nearMarker.color }}>
                  {nearMarker.label}
                </span>
                <span className="block text-sm mt-0.5">
                  press <kbd className="px-1.5 bg-ink text-night font-bold">E</kbd> or tap to enter
                </span>
              </button>
            </div>
          )}
          <TouchPad />
        </div>
      )}
    </section>
  );
}
