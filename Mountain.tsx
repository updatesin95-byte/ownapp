import { useEffect, useRef, useState } from "react";
import { mountScene, atmosphere } from "./landscape";
export default function Mountain({
  enabled,
  clock,
}: {
  enabled: boolean;
  clock: Date;
}) {
  const image = useRef<HTMLImageElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const changed = () => setReduced(query.matches);
    query.addEventListener("change", changed);
    return () => query.removeEventListener("change", changed);
  }, []);
  const motion = enabled && !reduced;
  useEffect(() => {
    const scene = canvas.current,
      source = image.current;
    if (!motion || !scene || !source) return;
    let cancelled = false,
      close: (() => void) | undefined;
    source
      .decode()
      .then(() => {
        if (!cancelled) close = mountScene(scene, source);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      close?.();
    };
  }, [motion]);
  const [day, dawn, dusk] = atmosphere((clock.getTime() / 3600000 + 5.5) % 24);
  return (
    <div className="mountains" aria-hidden="true">
      <img
        ref={image}
        src={import.meta.env.BASE_URL+"ridge.jpg"}
        alt=""
        fetchPriority="high"
        style={{
          filter:
            "grayscale(1) sepia(" +
            (dawn + dusk) * 0.63 +
            ") brightness(" +
            (0.67 + day * 0.62) +
            ")",
        }}
      />
      {motion && <canvas ref={canvas} />}
    </div>
  );
}
