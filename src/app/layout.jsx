import "./globals.css";

export const metadata = {
  title: "LoanRate Pro — Multi-Lender Calculator",
  description: "Compare loan rates across FRFCU, USAL, Seattle Bank, FI Connect, and LFCU",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
