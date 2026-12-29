import { ABOUT_SERVICES } from "./about-content";

// Ana sayfanın panelde alanı olmayan metinleri ve seçimi.
// Proje adı ve alt başlığı panelden gelir; burada yalnızca sıra ve kare seçimi var.

export const HOME_INTRO =
  "At Studio Bomonty, the people who shape a brand are the people who photograph it. One team in Istanbul, from the first idea to the last frame.";

/** Renk sırasına göre; görseller public/home/{slug}.webp (4:5) */
export const HOME_PROJECTS = ["kaft-fender", "aris", "butterfly", "zdf", "numarine", "liores", "joali", "eila"];

const HOME_SERVICE_NAMES = ["Photography", "Art Direction", "Branding", "Campaign & Content", "Production"];

/** Metinler About sayfasıyla ortak */
export const HOME_SERVICES = HOME_SERVICE_NAMES.flatMap((name) =>
  ABOUT_SERVICES.filter((s) => s.name === name).map(({ name, text }) => ({ name, text }))
);
