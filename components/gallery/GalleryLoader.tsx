import { useEffect, useRef, useState } from 'react';

// Small counter shown while the photos load. It follows the real progress and
// eases between steps, so a fast (cached) load still reads as a short count.
export default function GalleryLoader({
  progress,
  onDone,
}: {
  progress: number; // 0 to 1
  onDone: () => void;
}) {
  const [value, setValue] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const target = useRef(0);
  const done = useRef(onDone);
  target.current = progress * 100;
  done.current = onDone;

  useEffect(() => {
    let frame = 0;
    let timer: ReturnType<typeof setTimeout>;
    let shown = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const step = Math.max(now - last, 0) * 0.2; // 0 to 100 in half a second at the fastest
      last = now;
      shown = Math.min(target.current, shown + step);
      setValue(Math.floor(shown));
      if (shown < 100) {
        frame = requestAnimationFrame(tick);
        return;
      }
      timer = setTimeout(() => {
        setLeaving(true);
        timer = setTimeout(() => done.current(), 250);
      }, 100);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div
      role="progressbar"
      aria-label="Loading archive"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black text-white text-[15px] font-medium tracking-[-0.02em] tabular-nums ${leaving ? '[&>span]:opacity-0' : ''}`}
    >
      <span className="transition-opacity duration-[250ms]">{value}</span>
    </div>
  );
}
