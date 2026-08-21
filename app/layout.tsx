import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aggettivi in accordo | A1 Italiano",
  description: "意大利语 A1 形容词性数配合互动练习：选择、改错与填空。",
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Aggettivi in accordo", description: "Genere · Numero · Frasi — 24 道 A1 意大利语互动练习", images: ["/og.png"] },
  twitter: { card: "summary_large_image", title: "Aggettivi in accordo", description: "Genere · Numero · Frasi — 24 道 A1 意大利语互动练习", images: ["/og.png"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
