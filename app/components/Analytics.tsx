"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

const GA_ID = "G-BPYGXQR3P7";

// Google Analytics for the public site. WICK (the guide portal) is left out
// so guide links and logins are never sent to Google.
export default function Analytics() {
  const pathname = usePathname();
  if (!pathname || pathname === "/wick" || pathname.startsWith("/wick/")) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}
      </Script>
    </>
  );
}
