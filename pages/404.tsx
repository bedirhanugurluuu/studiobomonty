import Link from "next/link";
import SEO from "@/components/SEO";

export default function Custom404() {
  return (
    <>
      <SEO title="Page not found - Studio Bomonty" description="The page you're looking for doesn't exist." />
      <section className="page-row min-h-[64vh] content-end pt-40 md:min-h-[80vh] md:pt-50 pb-16 text-white">
        <p className="page-label mb-3.5 md:mb-0">404</p>
        <div>
          <h1 className="max-w-3xl text-3xl font-medium uppercase md:text-[min(72px,6.3vw)]" style={{ lineHeight: ".9" }}>
            This page could not be found
          </h1>
          <Link href="/projects" className="mt-9 inline-block border-b border-white/50 pb-0.5 text-lg font-medium transition-colors hover:border-white">
            All Projects
          </Link>
        </div>
      </section>
    </>
  );
}
