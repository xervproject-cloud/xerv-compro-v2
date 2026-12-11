import Script from "next/script";

const GA_ID_PATTERN = /^(G|GT|AW|DC)-[A-Z0-9]+$/i;

/* Public GA4 measurement ID for xerv-project.id. NEXT_PUBLIC_GA_ID still
   overrides it, so a deploy can point at another property if needed. */
const DEFAULT_GA_ID = "G-Q4XRCBZHC0";

export function GoogleAnalytics() {
  // Keep local `next dev` traffic out of the production property.
  if (process.env.NODE_ENV !== "production") return null;

  const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim() || DEFAULT_GA_ID;
  if (!GA_ID_PATTERN.test(gaId)) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
        strategy="afterInteractive"
      />
      <Script id="ga-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', ${JSON.stringify(gaId)});
        `}
      </Script>
    </>
  );
}
