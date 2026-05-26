"use client";

import { useRef, useState, useCallback } from "react";

export function useFps() {
  const [fps, setFps] = useState(60);
  const frameTimesRef = useRef<number[]>([]);
  const lastTimeRef = useRef(performance.now());

  const tick = useCallback(() => {
    const now = performance.now();
    const delta = now - lastTimeRef.current;
    lastTimeRef.current = now;

    const frameTimes = frameTimesRef.current;
    frameTimes.push(delta);

    if (frameTimes.length > 30) {
      frameTimes.shift();
    }

    if (frameTimes.length >= 10) {
      const avgDelta = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
      setFps(1000 / avgDelta);
    }
  }, []);

  return { fps, tick };
}
