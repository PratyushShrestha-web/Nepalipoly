import "./globals.css";

export const metadata = {
  title: "Himal Vyapar — Nepali Monopoly",
  description: "A Nepal-themed property trading board game. Play multiplayer online with friends.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
