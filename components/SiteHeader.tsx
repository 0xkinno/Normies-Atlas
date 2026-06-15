"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { label: "DNA Card", href: "/specimen/42" },
  { label: "Explorer", href: "/explorer" },
  { label: "Siblings", href: "/siblings" },
  { label: "Rarity", href: "/rarity" },
];

export default function SiteHeader() {
  const path = usePathname();

  return (
    <header style={{
      backgroundColor: "#FFFFFF",
      borderBottom: "1px solid #E5E0D8",
      position: "sticky", top: 0, zIndex: 50,
    }}>
      <div style={{
        maxWidth: 1200, margin: "0 auto", padding: "0 32px",
        height: 60, display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
          <div style={{
            width: 30, height: 30, backgroundColor: "#1C1A17", borderRadius: 6,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{ fontFamily: "Syne, sans-serif", fontSize: 14, fontWeight: 800, color: "#C4832A" }}>N</span>
          </div>
          <span style={{ fontFamily: "Syne, sans-serif", fontSize: 16, fontWeight: 800, color: "#1C1A17", letterSpacing: "-0.02em" }}>
            NORMIES
          </span>
          <span style={{ fontFamily: "Inter, sans-serif", fontSize: 10, fontWeight: 600, color: "#C4832A", letterSpacing: "0.12em", backgroundColor: "#FDF3E7", padding: "2px 8px", borderRadius: 4 }}>
            ATLAS
          </span>
        </Link>

        <nav style={{ display: "flex", alignItems: "center", gap: 2 }}>
          {NAV.map((item) => {
            const base = item.href.replace("/42", "");
            const active = path === item.href || (base !== "/" && path.startsWith(base));
            return (
              <Link key={item.href} href={item.href} style={{
                fontFamily: "Inter, sans-serif", fontSize: 13, fontWeight: 500,
                padding: "6px 14px", borderRadius: 6, textDecoration: "none",
                color: active ? "#1C1A17" : "#7A7163",
                backgroundColor: active ? "#F0EDE6" : "transparent",
                transition: "all 0.15s",
              }}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}