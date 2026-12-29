import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import RoundArrow from "./RoundArrow";
import styles from "./Home.module.css";

export interface HomeProject {
  slug: string;
  title: string;
  subtitle: string;
}

export default function SelectedProjects({ projects }: { projects: HomeProject[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef(0);
  const [index, setIndex] = useState(0);
  const last = projects.length - 1;

  const position = () => {
    const el = scrollerRef.current;
    const max = el ? el.scrollWidth - el.clientWidth : 0;
    return el && max > 0 ? Math.min(1, Math.max(0, el.scrollLeft / max)) * last : 0;
  };

  const goTo = (next: number) => {
    const el = scrollerRef.current;
    if (!el || last < 1) return;
    targetRef.current = Math.min(last, Math.max(0, next));
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({
      left: (targetRef.current / last) * (el.scrollWidth - el.clientWidth),
      behavior: calm ? "auto" : "smooth",
    });
  };

  // Sayaç şeridi izler; fareyle tutup sürüklemek de mümkün
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    let idle = 0;
    let drag: { x: number; left: number; from: number } | null = null;
    let moved = false;

    const onScroll = () => {
      setIndex(Math.round(position()));
      window.clearTimeout(idle);
      idle = window.setTimeout(() => (targetRef.current = Math.round(position())), 140);
    };
    const onDown = (e: PointerEvent) => {
      moved = false;
      if (e.pointerType === "mouse" && e.button === 0) {
        drag = { x: e.clientX, left: el.scrollLeft, from: position() };
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!moved && Math.abs(dx) < 6) return;
      moved = true;
      el.classList.add(styles.dragging);
      el.scrollTo({ left: drag.left - dx, behavior: "instant" });
    };
    const onUp = () => {
      if (!drag) return;
      const now = position();
      if (moved) goTo(now > drag.from ? Math.ceil(now - 0.15) : Math.floor(now + 0.15));
      drag = null;
      window.setTimeout(() => {
        moved = false;
        el.classList.remove(styles.dragging);
      });
    };
    // Sürükleme bir projeyi açmasın
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("click", onClick, true);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("resize", onScroll);
    return () => {
      window.clearTimeout(idle);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("click", onClick, true);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("resize", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last]);

  if (projects.length === 0) return null;

  return (
    <section id="selected-projects" className={styles.strip}>
      <div className={styles.stripHead}>
        <h2 className={styles.label}>
          Selected Projects{" "}
          <span className={styles.count}>
            {index + 1}/{projects.length}
          </span>
        </h2>
        <Link href="/projects" className={styles.more}>
          All Projects
        </Link>
      </div>
      <div ref={scrollerRef} className={styles.scroller}>
        <div className={styles.track}>
          {projects.map((project) => (
            <Link key={project.slug} href={`/projects/${project.slug}`} className={styles.card} draggable={false}>
              <span className={styles.frame}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/home/${project.slug}.webp`} alt="" loading="lazy" draggable={false} />
              </span>
              <span className={styles.caption}>
                {project.title}
                <span>{project.subtitle}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
      <div className={clsx(styles.arrows, styles.stripArrows)}>
        <RoundArrow direction="prev" label="Previous project" onClick={() => goTo(targetRef.current - 1)} disabled={index === 0} />
        <RoundArrow direction="next" label="Next project" onClick={() => goTo(targetRef.current + 1)} disabled={index === last} />
      </div>
    </section>
  );
}
