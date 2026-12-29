"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { usePathname } from "next/navigation";
import { useHeaderSettings } from "../hooks/useHeaderSettings";
import Image from "next/image";

export default function Header() {
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [istanbulTime, setIstanbulTime] = useState("");
  const { settings: headerSettings } = useHeaderSettings();
  const pathname = usePathname();
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dropdownContentRef = useRef<HTMLDivElement | null>(null);
  const [menuHeight, setMenuHeight] = useState(0);
  const CLOSE_DELAY = 220;
  const BASE_CONTAINER_HEIGHT = 112;

  // Client-side mount kontrolü - hydration hatasını önlemek için
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Istanbul",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    const updateTime = () => {
      const formatted = formatter.format(new Date());
      setIstanbulTime(`${formatted} IST`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const forceBlackTextPages = ["/about", "/blog", "/careers", "/projects", "/contact"];
  const isDarkText = pathname ?
    forceBlackTextPages.includes(pathname) || pathname.startsWith("/blog/") :
    false;

  // Menü öğelerini sadece DB'den veri geldiğinde göster
  const fallbackNavItems = useMemo(
    () => [
      { id: "fallback-1", href: "/projects", label: "PROJECTS", order: 1 },
      { id: "fallback-2", href: "/about", label: "ABOUT", order: 2 },
      { id: "fallback-3", href: "/gallery", label: "ARCHIVE", order: 3 },
    ],
    []
  );

  const navItems = useMemo(() => {
    if (headerSettings?.menu_items && headerSettings.menu_items.length > 0) {
      return [...headerSettings.menu_items].sort((a: any, b: any) => a.order - b.order);
    }
    return fallbackNavItems;
  }, [headerSettings?.menu_items, headerSettings, fallbackNavItems]);

  const activeBackground = scrolled || menuOpen || isDarkText;

  const openMenu = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setMenuOpen(true);
  };

  const keepMenuOpen = () => {
    if (menuOpen) {
      openMenu();
    }
  };

  const scheduleClose = (delay = CLOSE_DELAY) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = setTimeout(() => {
      setMenuOpen(false);
      closeTimeoutRef.current = null;
    }, delay);
  };

  useEffect(() => {
    const updateMenuHeight = () => {
      if (dropdownContentRef.current) {
        setMenuHeight(dropdownContentRef.current.scrollHeight);
      }
    };

    updateMenuHeight();
    window.addEventListener("resize", updateMenuHeight);

    return () => {
      window.removeEventListener("resize", updateMenuHeight);
    };
  }, [navItems]);

  useEffect(() => {
    if (dropdownContentRef.current) {
      setMenuHeight(dropdownContentRef.current.scrollHeight);
    }
  }, [menuOpen]);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  return (
    <header
      className={clsx(
        "fixed left-1/2 top-4 md:top-6 z-[80] px-4 md:px-6 w-full max-w-[680px] md:max-w-none -translate-x-1/2 transition-all duration-500",
        menuOpen && "pb-6"
      )}
    >
        <div
          className={clsx(
            "header-container relative mx-auto overflow-hidden rounded-[10px] px-3 ring-1 ring-black/5 transition-[max-height,background-color] duration-500 ease-out backdrop-blur"
          )}
          style={{
            maxHeight: `${menuOpen ? BASE_CONTAINER_HEIGHT + menuHeight : BASE_CONTAINER_HEIGHT}px`,
            backgroundColor: 'rgba(61, 61, 61, 0.4)',
            backdropFilter: 'blur(30px)',
          }}
          onMouseLeave={() => scheduleClose()}
          onMouseEnter={keepMenuOpen}
        >
        <div className="flex items-center justify-between gap-6 py-4 md:grid md:grid-cols-[27fr_73fr] md:gap-0">
          <Link
            href="/"
            className="flex items-center"
            onClick={() => setMenuOpen(false)}
          >
            {/* Logo'yu direkt images klasöründen çekiyoruz */}
            <div className="relative -ml-1.5 h-6 w-41">
              <Image
                src="/images/logo.png"
                alt="Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            {/* Panelden logo çekme - şimdilik yorum satırında
            {headerSettings?.logo_image_url ? (
              <div className="relative h-6 w-36">
                <Image
                  src={headerSettings.logo_image_url}
                  alt="Logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            ) : headerSettings?.logo_text ? (
              <span className="text-sm font-semibold uppercase tracking-[0.3em]">
                {headerSettings.logo_text}
              </span>
            ) : (
              <span className="text-sm font-semibold uppercase tracking-[0.3em]">
                StudioBomonty
              </span>
            )}
            */}
          </Link>

          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium uppercase"
          >
            {navItems.map((item: any) => (
              <Link
                key={item.href}
                href={item.href}
                className="group relative block"
                onClick={() => setMenuOpen(false)}
              >
                <span className="relative inline-block text-white transition-transform duration-300 uppercase">
                  {item.label.toUpperCase()}
                  <span className="absolute left-0 bottom-0 h-[1px] w-full origin-left scale-x-0 bg-white transition-transform duration-300 ease-out group-hover:scale-x-100" />
                </span>
              </Link>
            ))}
            {/* Saat yalnızca tarayıcıda bilinir; sunucuda boş kalır */}
            <span className="ml-auto text-white/60 tabular-nums">{istanbulTime}</span>
          </nav>

          {/* Açılır menü yalnızca telefonda; masaüstünde bütün linkler barda */}
          <div className="relative flex items-center cursor-pointer md:hidden">
            <button
              className="relative flex h-6 w-6 items-center justify-end cursor-pointer"
              onMouseEnter={openMenu}
              onFocus={openMenu}
              onBlur={() => scheduleClose()}
              onClick={() => openMenu()}
              aria-expanded={menuOpen}
              aria-label="Toggle navigation"
            >
              <div
                className={clsx(
                  "grid h-3 w-3 grid-cols-2 grid-rows-2 gap-[4px] transition-transform duration-300",
                  menuOpen ? "rotate-[-90deg] scale-90" : "rotate-0 scale-100"
                )}
              >
                {[0, 1, 2, 3].map((dot) => (
                  <span
                    key={dot}
                    className={clsx(
                      "block h-[4px] w-[4px] bg-white transition-colors duration-300",
                      activeBackground || menuOpen ? "opacity-60" : "opactiy-100"
                    )}
                  />
                ))}
              </div>
            </button>
          </div>
        </div>

        <div
          className={clsx(
            "menu-open md:hidden overflow-hidden text-xs uppercase transition-[max-height] duration-500 ease-out",
            menuOpen ? "pointer-events-auto" : "pointer-events-none"
          )}
          style={{ maxHeight: `${menuOpen ? menuHeight : 0}px` }}
          onMouseEnter={openMenu}
          onMouseLeave={() => scheduleClose()}
        >
          <div
            ref={dropdownContentRef}
            className="grid gap-6 md:gap-12 pt-4 pb-4 text-xs uppercase md:grid-cols-2"
          >
            {navItems.length > 0 ? (
              <nav className="flex flex-col gap-1 text-sm font-medium md:col-span-2">
                {navItems.map((item: any, index: number) => (
                  <div key={item.href} className="overflow-hidden">
                    <Link
                      href={item.href}
                      className="group inline-block"
                      onClick={() => setMenuOpen(false)}
                    >
                      <span
                        className="relative inline-block text-3xl text-white uppercase"
                        style={{
                          transform: menuOpen ? "translateY(0%)" : "translateY(100%)",
                          opacity: menuOpen ? 1 : 0,
                          transition: "transform 0.8s ease-out, opacity 0.8s ease-out",
                          transitionDelay: menuOpen ? `${0.05 * index}s` : "0s",
                        }}
                      >
                        {item.label.toUpperCase()}
                        <span
                          className="absolute left-0 bottom-0 h-[1px] w-full origin-left scale-x-0 bg-white transition-transform duration-300 ease-out group-hover:scale-x-100"
                        />
                      </span>
                    </Link>
                  </div>
                ))}
              </nav>
            ) : null}

            {headerSettings?.social_items && headerSettings.social_items.length > 0 && mounted ? (
              <div className="flex gap-2 text-white items-end">
                {headerSettings.social_items
                  .filter((social: any) => social.name?.toLowerCase() === "instagram")
                  .sort((a: any, b: any) => a.order - b.order)
                  .map((social: any, index: number) => (
                    <div key={social.id} className="overflow-hidden">
                      <a
                        href="https://www.instagram.com/studiobomonty"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block tracking-[0.3em] hover:opacity-100 transition-opacity uppercase"
                        style={{
                          transform: menuOpen ? "translateY(0%)" : "translateY(100%)",
                          opacity: menuOpen ? .4 : 0,
                          transition: "transform 0.8s ease-out, opacity 0.8s ease-out",
                          transitionDelay: menuOpen ? `${0.08 * (index + 1)}s` : "0s",
                        }}
                      >
                        {social.name.toUpperCase()}
                      </a>
                    </div>
                  ))}
              </div>
            ) : null}
            <div className="flex flex-col items-start justify-end gap-1 md:items-end">
              <div className="overflow-hidden">
                {mounted ? (
                  <span
                    className="block text-sm font-medium tracking-[0.35em] text-white"
                    style={{
                      transform: menuOpen ? "translateY(0%)" : "translateY(100%)",
                      opacity: menuOpen ? .4 : 0,
                      transition: "transform 0.8s ease-out, opacity 0.8s ease-out",
                      transitionDelay: menuOpen ? "0.35s" : "0s",
                    }}
                  >
                    {istanbulTime}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}