"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { fetchFooter } from "@/lib/api";
import type { Footer } from "@/lib/api";

const INSTAGRAM = "https://www.instagram.com/studiobomonty";

// Paneldeki footer verisinin eksiklerini tamamlar: Archive, güncel yıl, boş sosyal linkler
const withArchive = (items: Footer["sitemap_items"]) => {
    if (items.some((item) => item.link === "/gallery")) return items;
    const at = items.findIndex((item) => item.link === "/contact");
    const list = [...items];
    list.splice(at < 0 ? list.length : at, 0, { name: "Archive", link: "/gallery" });
    return list;
};
const realSocials = (items: Footer["social_items"]) =>
    items
        .map((item) => (item.link === "#" && item.name === "Instagram" ? { ...item, link: INSTAGRAM } : item))
        .filter((item) => item.link && item.link !== "#");
const copyright = (text: string) =>
    text.replace("All Right Reserved", "All Rights Reserved").replace(/©\s?\d{4}\.?/, `©${new Date().getFullYear()}`);

export default function Footer() {
    const [footer, setFooter] = useState<Footer | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchFooter()
          .then((data) => {
            if (data) {
              setFooter(data);
            }
          })
          .catch((error) => {
            console.error('Footer yükleme hatası:', error);
          })
          .finally(() => {
            setLoading(false);
          });
    }, []);

    // Loading durumunda hiçbir şey gösterme
    if (loading || !footer) {
        return null;
    }

    return (
        <footer className="bg-black text-white relative bottom-0 px-7 pt-25 pb-15 md:px-9" style={{ zIndex: '1' }}>
            <div className="mx-auto">
                {/* Line */}
                <div className="border-t border-white opacity-25" />

                {/* Grid */}
                <div className="grid grid-cols-1 gap-10 pt-10 text-sm md:gap-0 md:grid-cols-[27fr_24fr_49fr]">
                    {/* Logo */}
                    <div className="flex flex-col items-start gap-4">
                        <Link href="/" className="inline-flex items-center">
                            <Image src="/images/logo.png" alt="Studio Bomonty" width={156} height={24} className="-ml-[5px] h-auto w-[156px]" />
                        </Link>
                    </div>

                    {/* Sitemap */}
                    <div className="flex flex-col gap-4">
                        <ul className="space-y-2">
                            {withArchive(footer.sitemap_items).map((item, i) => (
                                <li key={i} className="mb-0">
                                    <a
                                        href={item.link}
                                        className="group uppercase relative inline-block text-white text-md font-medium"
                                    >
                                        <span className="relative inline-block">
                                            {item.name}
                                        </span>
                                        <span className="pointer-events-none absolute left-0 bottom-0 block h-[1px] w-full origin-left scale-x-0 bg-white transition-transform duration-300 ease-out group-hover:scale-x-100" />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Socials */}
                    <div className="flex flex-col gap-4">
                        <ul className="space-y-2">
                            {realSocials(footer.social_items).map((item, i) => (
                                <li key={i} className="mb-0">
                                    <a
                                        href={item.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group relative uppercase inline-block text-white text-md font-medium"
                                    >
                                        <span className="relative inline-block">
                                            {item.name}
                                        </span>
                                        <span className="pointer-events-none absolute left-0 bottom-0 block h-[1px] w-full origin-left scale-x-0 bg-white transition-transform duration-300 ease-out group-hover:scale-x-100" />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Bottom Text */}
                <div className="mt-18 text-xs font-medium text-white/55 md:pl-[27%]" style={{ letterSpacing: 0 }}>
                    {copyright(footer.copyright_text)}
                </div>
            </div>
        </footer>
    );
}
