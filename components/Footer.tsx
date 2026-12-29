"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchContactContent, fetchFooter } from "@/lib/api";
import { formatAddress, formatPhone } from "@/lib/format";
import { logotype, monogram } from "@/lib/brand-marks";
import styles from "./Footer.module.css";

const INSTAGRAM = "https://www.instagram.com/studiobomonty";

// Panel yüklenene kadar (ya da yüklenemezse) gösterilen bilgiler
const defaults = {
  menu: [
    { name: "Projects", link: "/projects" },
    { name: "About", link: "/about" },
    { name: "Archive", link: "/gallery" },
    { name: "Contact", link: "/contact" },
  ],
  address: formatAddress("Firuzağa, Çukurcuma Street Beyoğlu, 34425, Istanbul/Türkiye"),
  addressLink: "",
  email: "arzu@bomonty.com",
  phone: "+90(532)2461571",
  instagram: INSTAGRAM,
};
type Info = typeof defaults;

let cache: Info | null = null;

async function load(): Promise<Info> {
  const [footer, contact] = await Promise.all([
    fetchFooter().catch(() => null),
    fetchContactContent().catch(() => null),
  ]);
  const instagram = footer?.social_items?.find((item) => item.name.toLowerCase() === "instagram")?.link;
  return {
    ...defaults,
    address: formatAddress(contact?.address || defaults.address),
    addressLink: contact?.address_link || defaults.addressLink,
    email: contact?.email || defaults.email,
    phone: contact?.phone || defaults.phone,
    instagram: instagram && instagram !== "#" ? instagram : INSTAGRAM,
  };
}

export default function Footer() {
  const [info, setInfo] = useState<Info>(cache ?? defaults);

  useEffect(() => {
    if (cache) return;
    let alive = true;
    load().then((data) => {
      cache = data;
      if (alive) setInfo(data);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <footer className={styles.footer}>
      <div className={styles.columns}>
        <div className={styles.office}>
          <h2 className={styles.label}>Office</h2>
          <address className={styles.address}>
            {info.addressLink ? (
              <a href={info.addressLink} target="_blank" rel="noopener noreferrer">
                {info.address}
              </a>
            ) : (
              info.address
            )}
          </address>
        </div>

        <nav className={styles.menu} aria-label="Footer">
          <h2 className={styles.label}>Menu</h2>
          <ul>
            {info.menu.map((item) => (
              <li key={item.link}>
                <Link href={item.link}>{item.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.contact}>
          <h2 className={styles.label}>New Business</h2>
          <ul>
            <li>
              <a href={`mailto:${info.email}`}>{info.email}</a>
            </li>
            <li>
              <a href={`tel:${info.phone.replace(/[^+\d]/g, "")}`}>{formatPhone(info.phone)}</a>
            </li>
          </ul>
        </div>

        <div className={styles.follow}>
          <h2 className={styles.label}>Follow</h2>
          <a href={info.instagram} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
        </div>
      </div>

      <Link href="/" className={styles.mark} aria-label="Studio Bomonty, home">
        <svg className={styles.logotype} viewBox={logotype.viewBox} aria-hidden="true">
          <path d={logotype.path} />
        </svg>
        <svg className={styles.monogram} viewBox={monogram.viewBox} aria-hidden="true">
          <path d={monogram.path} />
        </svg>
      </Link>

      <div className={styles.legal}>
        <p suppressHydrationWarning>© {new Date().getFullYear()} Studio Bomonty</p>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          Back to Top
        </button>
      </div>
    </footer>
  );
}
