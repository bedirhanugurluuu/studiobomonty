import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { HOME_SERVICES } from "@/lib/home-content";
import RoundArrow from "./RoundArrow";
import styles from "./Home.module.css";

const COUNT = HOME_SERVICES.length;

const Words = ({ text }: { text: string }) => (
  <>
    {text.split(" ").map((word, i) => (
      <span key={i}>
        <span className={styles.word} data-word>
          <i>{word}</i>
        </span>{" "}
      </span>
    ))}
  </>
);

export default function HomeServices() {
  const panelsRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  // Metin satır satır gelsin diye her kelimenin satır numarası
  useEffect(() => {
    const measure = () => {
      Array.from(panelsRef.current?.children ?? []).forEach((panel) => {
        let top = -1;
        let line = -1;
        panel.querySelectorAll<HTMLElement>("[data-word]").forEach((word) => {
          if (word.offsetTop !== top) {
            top = word.offsetTop;
            line += 1;
          }
          word.style.setProperty("--line", String(line));
        });
      });
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <section className={styles.services}>
      <h2 className={styles.label}>
        Services{" "}
        <span className={styles.count}>
          {index + 1}/{COUNT}
        </span>
      </h2>
      <div>
        <div ref={panelsRef} className={styles.panels} aria-live="polite">
          {HOME_SERVICES.map((service, i) => (
            <div key={service.name} className={clsx(styles.panel, i === index && styles.current)}>
              <h3>
                <Words text={service.name} />
              </h3>
              <p>
                <Words text={service.text} />
              </p>
            </div>
          ))}
        </div>
        <div className={styles.arrows}>
          <RoundArrow direction="prev" label="Previous service" onClick={() => setIndex((i) => (i + COUNT - 1) % COUNT)} />
          <RoundArrow direction="next" label="Next service" onClick={() => setIndex((i) => (i + 1) % COUNT)} />
        </div>
      </div>
    </section>
  );
}
