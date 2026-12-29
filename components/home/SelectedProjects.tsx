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

const WIDE = "(min-width: 768px)";
/** Kendiliğinden akış hızı, px/sn */
const DRIFT = 26;
/** Kullanıcı bıraktıktan sonra akışın yeniden başlaması için bekleme, ms */
const REST = 1200;

const mod = (value: number, size: number) => ((value % size) + size) % size;

export default function SelectedProjects({ projects }: { projects: HomeProject[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef<(direction: number) => void>(() => {});
  const [index, setIndex] = useState(0);
  const [wide, setWide] = useState(false);
  const count = projects.length;

  useEffect(() => {
    const query = window.matchMedia(WIDE);
    const update = () => setWide(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Telefon: sıradan parmakla kaydırma, sayaç şeridi izler
  useEffect(() => {
    const el = scrollerRef.current;
    if (wide || !el || count < 2) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setIndex(max > 0 ? Math.round(Math.min(1, Math.max(0, el.scrollLeft / max)) * (count - 1)) : 0);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    return () => el.removeEventListener("scroll", update);
  }, [wide, count]);

  // Geniş ekran: set üç kez yan yana durur, ortadaki etrafında sonsuz döner.
  // Şerit yavaşça akar; üzerine gelince durur, sürükleme, kaydırma ve oklarla da ilerler.
  useEffect(() => {
    const section = sectionRef.current;
    const el = scrollerRef.current;
    const track = trackRef.current;
    if (!wide || !section || !el || !track || count < 2) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let card = 0; // bir kare + boşluk
    let set = 0; // sekiz karenin toplamı
    let line = 0; // yazıların başladığı çizgi
    let pos = 0;
    let written = 0;
    let speed = 0;
    let goal: number | null = null;
    let holdUntil = 0;
    let hovered = false;
    let touching = false;
    let drag: { x: number; time: number; startX: number } | null = null;
    let moved = false;
    let last = 0;
    let frame = 0;

    const write = () => {
      const whole = Math.floor(pos);
      if (whole !== written) el.scrollLeft = whole;
      written = el.scrollLeft;
      // scrollLeft tam piksele yuvarlanır; kalanı transform taşır ki akış titremesin
      track.style.transform = `translate3d(${whole - pos}px, 0, 0)`;
    };
    const slot = () => (pos + line - set) / card;

    const measure = () => {
      const cards = track.children;
      const before = card ? slot() : 0;
      card = (cards[1] as HTMLElement).offsetLeft - (cards[0] as HTMLElement).offsetLeft;
      set = card * count;
      const arrow = section.querySelector("button");
      line = arrow ? arrow.getBoundingClientRect().left - el.getBoundingClientRect().left : 0;
      goal = null;
      pos = set - line + before * card;
      write();
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;

      // Trackpad, dokunma ya da klavye şeridi kendisi kaydırdıysa ona uy
      if (Math.abs(el.scrollLeft - written) > 1) {
        pos = el.scrollLeft;
        written = pos;
        track.style.transform = "";
        speed = 0;
        goal = null;
        holdUntil = now + REST;
      }

      if (goal !== null) {
        const rest = goal - pos;
        pos += calm ? rest : rest * (1 - Math.exp(-dt * 7));
        if (Math.abs(goal - pos) < 0.5) {
          pos = goal;
          goal = null;
          holdUntil = now + REST;
        }
      } else if (!drag) {
        const focused = Boolean(section.querySelector(":focus-visible"));
        const still = calm || hovered || touching || focused || now < holdUntil;
        speed += ((still ? 0 : DRIFT) - speed) * (1 - Math.exp(-dt * 3.5));
        if (Math.abs(speed) > 0.5) pos += speed * dt;
      }

      const handled = now >= holdUntil || goal !== null || drag !== null;
      const nearEdge = pos < 900 || pos > set * 3 - el.clientWidth - 900;
      if (handled || nearEdge) {
        const base = set - line;
        const wrapped = base - set / 2 + mod(pos - (base - set / 2), set);
        if (goal !== null) goal += wrapped - pos;
        pos = wrapped;
      }
      if (Math.abs(pos - written) > 0.01) write();
      setIndex(mod(Math.round(slot()), count));
    };

    stepRef.current = (direction) => {
      const from = goal !== null ? (goal + line - set) / card : slot();
      // Akış sırasında yarım kalan kareyi de tam adıma tamamla
      const next = direction > 0 ? Math.floor(from + 0.35) + 1 : Math.ceil(from - 0.35) - 1;
      speed = 0;
      goal = set - line + next * card;
    };

    const onEnter = (e: PointerEvent) => (hovered = e.pointerType === "mouse");
    const onLeave = () => (hovered = false);
    const onTouchStart = () => (touching = true);
    const onTouchEnd = () => {
      touching = false;
      holdUntil = performance.now() + REST;
    };
    const onDown = (e: PointerEvent) => {
      moved = false;
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      goal = null;
      speed = 0;
      drag = { x: e.clientX, startX: e.clientX, time: performance.now() };
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      if (!moved && Math.abs(e.clientX - drag.startX) < 6) return;
      moved = true;
      el.classList.add(styles.dragging);
      const now = performance.now();
      const dx = drag.x - e.clientX;
      pos += dx;
      speed = speed * 0.6 + (dx / Math.max(0.008, (now - drag.time) / 1000)) * 0.4;
      drag.x = e.clientX;
      drag.time = now;
    };
    const onUp = () => {
      if (!drag) return;
      if (!moved || performance.now() - drag.time > 80) speed = 0;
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

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    resize.observe(track);
    // Yalnızca ekrandayken çalış
    const view = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    view.observe(section);

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("click", onClick, true);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      track.style.transform = "";
      el.scrollLeft = 0;
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("click", onClick, true);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [wide, count]);

  if (projects.length === 0) return null;

  return (
    <section ref={sectionRef} id="selected-projects" className={styles.strip}>
      <div className={styles.stripHead}>
        <h2 className={styles.label}>
          Selected Projects{" "}
          <span className={styles.count}>
            {index + 1}/{count}
          </span>
        </h2>
        <Link href="/projects" className={styles.more}>
          All Projects
        </Link>
      </div>
      <div ref={scrollerRef} className={styles.scroller}>
        <div ref={trackRef} className={styles.track}>
          {[0, 1, 2].flatMap((copy) => projects.map((project) => (
            <Link
              key={`${copy}-${project.slug}`}
              href={`/projects/${project.slug}`}
              className={clsx(styles.card, copy !== 1 && styles.copy)}
              aria-hidden={copy !== 1 || undefined}
              tabIndex={copy !== 1 ? -1 : undefined}
              draggable={false}
            >
              <span className={styles.frame}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/home/${project.slug}.webp`} alt="" loading="lazy" draggable={false} />
              </span>
              <span className={styles.caption}>
                {project.title}
                <span>{project.subtitle}</span>
              </span>
            </Link>
          )))}
        </div>
      </div>
      <div className={clsx(styles.arrows, styles.stripArrows)}>
        <RoundArrow direction="prev" label="Previous project" onClick={() => stepRef.current(-1)} />
        <RoundArrow direction="next" label="Next project" onClick={() => stepRef.current(1)} />
      </div>
    </section>
  );
}
