import Link from "next/link";
import styles from "./Home.module.css";

export default function ContactCard() {
  return (
    <section className={styles.contact}>
      <Link href="/contact">
        <picture>
          <source media="(max-width: 767px)" srcSet="/home/contact-m.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/home/contact-d.webp" alt="" loading="lazy" />
        </picture>
        <div className={styles.contactText}>
          <h2 className={styles.label}>Contact</h2>
          <div>
            <p>Have a project in mind?</p>
            <span className={styles.more}>Get in Touch</span>
          </div>
        </div>
      </Link>
    </section>
  );
}
