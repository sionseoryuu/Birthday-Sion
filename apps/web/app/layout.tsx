import "./globals.css";
export const metadata = { title: "Sion Seoryuu: A Night Between Two Years" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><head>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;700&family=Great+Vibes&family=DM+Sans:wght@400;600&display=swap" />
  </head><body>{children}</body></html>);
}
