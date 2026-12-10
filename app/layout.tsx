import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL("https://shehryar08.github.io"),
  title: "Mian Shehryar Hassan | Computer Science Student",
  description: "Portfolio of Mian Shehryar Hassan, a Computer Science student at the University of Trento focused on software development, dependable systems, software quality, and networking.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Mian Shehryar Hassan | Computer Science Portfolio",
    description: "Software development, Java projects, software quality, and networking.",
    url: "/",
    type: "profile",
    images: ["/assets/shehryar-portrait.png"],
  },
  twitter: {
    card: "summary",
    title: "Mian Shehryar Hassan | Computer Science Portfolio",
    description: "Software development, Java projects, software quality, and networking.",
    images: ["/assets/shehryar-portrait.png"],
  },
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

const themeScript = `
  (() => {
    document.documentElement.classList.add('js');
    let stored = null;
    try {
      stored = localStorage.getItem('shehryar-theme');
    } catch {
      // Use the system preference when browser storage is unavailable.
    }
    const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = stored === 'dark' || stored === 'light' ? stored : preferred;
  })();
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
