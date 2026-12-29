import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { HOME_INTRO } from "@/lib/home-content";
import styles from "./Home.module.css";

const WORDS = HOME_INTRO.split(" ");

export default function HomeIntro() {
  const textRef = useRef<HTMLParagraphElement>(null);
  const [lit, setLit] = useState(0);

  // Sayfa kaydıkça kelimeler sırayla aydınlanır
  useEffect(() => {
    const update = () => {
      if (!textRef.current) return;
      const rect = textRef.current.getBoundingClientRect();
      const progress = (window.innerHeight * 0.86 - rect.top) / (rect.height + window.innerHeight * 0.3);
      setLit(Math.min(WORDS.length, Math.max(0, Math.ceil(progress * WORDS.length))));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section className={styles.intro}>
      <h2 className={styles.label}>Studio</h2>
      <div>
        <p ref={textRef} className={styles.introText}>
          {WORDS.map((word, i) => (
            <span key={i} className={i < lit ? styles.on : undefined}>
              {word}{" "}
            </span>
          ))}
        </p>
        <Link href="/about" className={styles.more}>
          About Us
        </Link>
      </div>
    </section>
  );
}
