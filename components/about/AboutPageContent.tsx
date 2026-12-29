"use client";
import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AboutContent, Project, ProjectTab, normalizeImageUrl } from "@/lib/api";
import {
  ABOUT_CLIENTS_EXTRA,
  ABOUT_CLIENTS_HIDDEN,
  ABOUT_CTA,
  ABOUT_SECTORS,
  ABOUT_SECTORS_INTRO,
  ABOUT_SERVICES,
  ABOUT_VALUE_TEXTS,
} from "@/lib/about-content";
import styles from "./About.module.css";

export type AboutProject = Pick<Project, "slug" | "title" | "client_name" | "banner_media" | "project_tab_ids">;

interface AboutPageContentProps {
  content: AboutContent;
  projects: AboutProject[];
  tabs: ProjectTab[];
}

interface AboutClient {
  name: string;
  slug: string;
  sectors: string[];
}

const ALL = "All";
const sortKey = (name: string) => name.replace(/^The /, "");

export function buildClients(projects: AboutProject[], tabs: ProjectTab[]): AboutClient[] {
  const sectorNames = new Set(ABOUT_SECTORS.map((sector) => sector.name));
  const tabNames = new Map(tabs.map((tab) => [tab.id, tab.name]));
  const clients = new Map<string, AboutClient>();

  const add = (rawName: string, slug: string, sectors: string[]) => {
    const name = rawName.trim();
    if (!name || ABOUT_CLIENTS_HIDDEN.includes(name)) return;
    const client = clients.get(name) || { name, slug, sectors: [] };
    client.sectors = Array.from(new Set([...client.sectors, ...sectors]));
    clients.set(name, client);
  };

  projects.forEach((project) => {
    const sectors = (project.project_tab_ids || [])
      .map((id) => tabNames.get(id) || "")
      .filter((name) => sectorNames.has(name));
    add(project.client_name || "", project.slug, sectors);
  });

  const published = new Set(projects.map((project) => project.slug));
  ABOUT_CLIENTS_EXTRA.filter((client) => published.has(client.slug)).forEach((client) =>
    add(client.name, client.slug, [client.sector])
  );

  return Array.from(clients.values()).sort((a, b) => sortKey(a.name).localeCompare(sortKey(b.name), "tr"));
}

export default function AboutPageContent({ content, projects, tabs }: AboutPageContentProps) {
  const bySlug = useMemo(() => new Map(projects.map((project) => [project.slug, project])), [projects]);
  const clients = useMemo(() => buildClients(projects, tabs), [projects, tabs]);
  const imageOf = (slug: string) => normalizeImageUrl(bySlug.get(slug)?.banner_media || "");

  const sectors = useMemo(
    () =>
      ABOUT_SECTORS.map((sector) => {
        const tabId = tabs.find((tab) => tab.name === sector.name)?.id;
        const count = projects.filter((project) => tabId && project.project_tab_ids?.includes(tabId)).length;
        return { ...sector, count };
      }).filter((sector) => sector.count > 0),
    [projects, tabs]
  );

  const [service, setService] = useState(0);
  const [sector, setSector] = useState(0);
  const [filter, setFilter] = useState(ALL);
  const [hovered, setHovered] = useState<string | null>(null);
  const clientsRef = useRef<HTMLElement | null>(null);

  const shownService = ABOUT_SERVICES[service] || ABOUT_SERVICES[0];
  const shownClient =
    clients.find((client) => client.name === hovered) ||
    clients.find((client) => filter === ALL || client.sectors.includes(filter));

  const openSector = (name: string) => {
    setFilter(name);
    clientsRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const values = [1, 2, 3, 4, 5, 6]
    .map((n) => ({
      title: String(content[`refined_value_${n}` as keyof AboutContent] || "").trim(),
      text: ABOUT_VALUE_TEXTS[n - 1],
    }))
    .filter((value) => value.title);

  const heroWords = (content.main_text || content.title || "").split(/\s+/).filter(Boolean);
  const heroImage = normalizeImageUrl(content.image_path || "");
  const ctaImage = imageOf(ABOUT_CTA.image);

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>
        {heroWords.map((word, index) => (
          <React.Fragment key={`${word}-${index}`}>
            <span style={{ animationDelay: `${index * 120}ms` }}>{word}</span>{" "}
          </React.Fragment>
        ))}
      </h1>
      {heroImage && (
        <div className={styles.hero}>
          <Image src={heroImage} alt="" fill priority quality={90} sizes="100vw" />
        </div>
      )}

      <section className={styles.row}>
        <h2>About us</h2>
        <p className={styles.lead}>{content.about_us_text || content.description}</p>
      </section>

      <section className={styles.row}>
        <h2>What we do</h2>
        <div>
          {ABOUT_SERVICES.map((item, index) => {
            const open = service === index;
            const examples = item.projects.map((slug) => bySlug.get(slug)).filter(Boolean) as AboutProject[];
            return (
              <div key={item.name} className={`${styles.service} ${open ? styles.open : ""}`}>
                <h3>
                  <button
                    type="button"
                    id={`service-${index}`}
                    aria-expanded={open}
                    aria-controls={`service-panel-${index}`}
                    onClick={() => setService(open ? -1 : index)}
                  >
                    {item.name}
                  </button>
                </h3>
                <div className={styles.more} id={`service-panel-${index}`} role="region" aria-labelledby={`service-${index}`}>
                  <div>
                    <div className={styles.detail}>
                      <p>{item.text}</p>
                      <ul>
                        {item.scope.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                      {examples.length > 0 && (
                        <div className={styles.seen}>
                          Seen in
                          {examples.map((project) => (
                            <Link key={project.slug} href={`/projects/${project.slug}`}>
                              {project.title}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <SideImage src={imageOf(shownService.image)} caption={bySlug.get(shownService.image)?.title} />
      </section>

      {sectors.length > 0 && (
        <section>
          <div className={`${styles.row} ${styles.sectorsHead}`}>
            <h2>Sectors</h2>
            <p>{ABOUT_SECTORS_INTRO}</p>
          </div>
          <div className={styles.sectors}>
            {sectors.map((item, index) => (
              <button
                key={item.name}
                type="button"
                className={sector === index ? styles.wide : ""}
                onMouseEnter={() => setSector(index)}
                onFocus={() => setSector(index)}
                onClick={() => openSector(item.name)}
              >
                {imageOf(item.image) && (
                  <Image
                    src={imageOf(item.image)}
                    alt=""
                    fill
                    quality={90}
                    sizes="(max-width: 1023px) 100vw, 75vw"
                    style={{ objectPosition: item.position }}
                  />
                )}
                <span className={styles.count}>
                  {item.count} {item.count === 1 ? "project" : "projects"}
                </span>
                <span className={styles.caption}>
                  <strong>{item.name}</strong>
                  <span>{item.text}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {clients.length > 0 && (
        <section className={`${styles.row} ${styles.clientsSection}`} ref={clientsRef}>
          <h2>Clients</h2>
          <div>
            <div className={styles.filters}>
              {[ALL, ...sectors.map((item) => item.name)].map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={filter === name}
                  className={filter === name ? styles.active : ""}
                  onClick={() => setFilter(name)}
                >
                  {name}
                </button>
              ))}
            </div>
            <div className={styles.clients}>
              {clients.map((client) => {
                const lit = hovered ? hovered === client.name : filter === ALL || client.sectors.includes(filter);
                return (
                  <Link
                    key={client.name}
                    href={`/projects/${client.slug}`}
                    className={lit ? "" : styles.faded}
                    onMouseEnter={() => setHovered(client.name)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(client.name)}
                    onBlur={() => setHovered(null)}
                  >
                    {client.name}
                  </Link>
                );
              })}
            </div>
          </div>
          {shownClient && <SideImage src={imageOf(shownClient.slug)} caption={shownClient.name} />}
        </section>
      )}

      {values.length > 0 && (
        <section className={styles.row}>
          <h2 className={styles.valuesTitle}>{content.refined_values_title || "Refined Studio Bomonty values"}</h2>
          <div className={styles.values}>
            {values.map((value) => (
              <div key={value.title}>
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <Link href="/contact" className={styles.cta}>
        {ctaImage && <Image src={ctaImage} alt="" fill quality={90} sizes="100vw" />}
        <span className={styles.ctaText}>
          <strong>{ABOUT_CTA.title}</strong>
          <span>{ABOUT_CTA.button}</span>
        </span>
      </Link>
    </div>
  );
}

function SideImage({ src, caption }: { src: string; caption?: string }) {
  if (!src) return null;
  return (
    <div className={styles.side}>
      <div>
        <Image src={src} alt="" fill quality={90} sizes="50vw" />
      </div>
      {caption && <p>{caption}</p>}
    </div>
  );
}
