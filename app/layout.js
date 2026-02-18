import "./globals.css";

export const metadata = {
  title: "GeoMapApp",
  description: "Geography maps and quiz for students",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
