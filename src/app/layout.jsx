import "./styles.js";
import AppShell from "./AppShell.jsx";

export const metadata = {
  title: "GameDevUtopia · GDU",
  description:
    "GameDevUtopia (GDU), a student-led game development community at PICT Pune and IIIT Kottayam. Build games, compete in jams, and learn from the industry.",
  icons: { icon: "/images/gdu_logo.png" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050507",
};

// Repeat visitors (and reduced-motion users) skip the boot sequence. This runs
// before first paint so the overlay never flashes; BootScreen then unmounts it.
const BOOT_GUARD = `try{if(sessionStorage.getItem("gdu-booted")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.setAttribute("data-booted","")}}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bungee&family=Chakra+Petch:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: BOOT_GUARD }} />
        <style dangerouslySetInnerHTML={{ __html: "html[data-booted] .boot{display:none!important}" }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
