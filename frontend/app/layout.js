import "./globals.css";

export const metadata = {
  title: "Doc Intelligence System",
  description: "GenAI document intelligence platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}