import "./globals.css";

export const metadata = {
  title: "Mochi — A little world in your notch",
  description:
    "Track coding agents, review requests and control music from your MacBook notch with Mochi.",
  icons: { icon: "/logo.png" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
