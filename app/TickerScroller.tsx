"use client";

import { ReactNode, useEffect, useRef, useState } from "react";

const SPEED = 40; // auto-scroll, px per second
const FRICTION = 0.95; // share of fling speed kept per 60fps frame

export default function TickerScroller({ children }: { children: ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);

  useEffect(() => {
    const box = boxRef.current!;
    const track = trackRef.current!;
    const set = setRef.current!;

    let width = 0; // width of one copy of the items
    let offset = 0;
    let velocity = 0; // fling speed after a swipe, px per second
    let hovered = false;
    let dragId: number | null = null;
    let lastX = 0;
    let lastMove = 0;
    let last = performance.now();
    let frame = 0;

    const move = (dx: number) => {
      if (!width) return;
      offset = (((offset + dx) % width) + width) % width; // endless loop both ways
      track.style.transform = `translate3d(${-offset}px,0,0)`;
    };

    const resize = new ResizeObserver(() => {
      width = set.getBoundingClientRect().width;
      if (width) setCopies(Math.ceil(box.clientWidth / width) + 1);
    });
    resize.observe(box);
    resize.observe(set);

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (dragId === null) {
        if (Math.abs(velocity) > SPEED) {
          move(velocity * dt);
          velocity *= Math.pow(FRICTION, dt * 60);
        } else if (!hovered) {
          move(SPEED * dt);
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragId = e.pointerId;
      lastX = e.clientX;
      lastMove = e.timeStamp;
      velocity = 0;
      box.setPointerCapture(e.pointerId);
    };
    const drag = (e: PointerEvent) => {
      if (e.pointerId !== dragId) return;
      const dx = lastX - e.clientX;
      const dt = (e.timeStamp - lastMove) / 1000;
      if (dt > 0) velocity = dx / dt;
      lastX = e.clientX;
      lastMove = e.timeStamp;
      move(dx);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== dragId) return;
      dragId = null;
      // no fling if the finger rested before lifting, or the page took over the gesture
      if (e.type === "pointercancel" || e.timeStamp - lastMove > 80) velocity = 0;
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovered = true;
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovered = false;
    };
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // leave pinch / ctrl+wheel zoom alone
      e.preventDefault(); // keep the page still while scrolling the ticker
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      velocity = 0;
      move(e.deltaMode === 1 ? delta * 16 : delta);
    };

    box.addEventListener("pointerdown", down);
    box.addEventListener("pointermove", drag);
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    box.addEventListener("pointerenter", enter);
    box.addEventListener("pointerleave", leave);
    box.addEventListener("wheel", wheel, { passive: false });

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", drag);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
      box.removeEventListener("pointerenter", enter);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("wheel", wheel);
    };
  }, []);

  return (
    // touch-pan-y: vertical swipes still scroll the page, horizontal ones drive the ticker
    <div
      ref={boxRef}
      className="overflow-hidden touch-pan-y select-none cursor-grab active:cursor-grabbing font-mono text-xs uppercase tracking-widest"
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        {Array.from({ length: copies }, (_, i) => (
          <div key={i} ref={i === 0 ? setRef : undefined} aria-hidden={i > 0} className="flex shrink-0 whitespace-nowrap">
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
