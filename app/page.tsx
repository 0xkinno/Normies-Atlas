"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { imageUrl } from "@/lib/normies";
import SiteHeader from "@/components/SiteHeader";

const FEATURED = [42, 1337, 7777, 999, 3141, 2048];

export default function Home() {
  const [input, setInput] = useState("");
  const [wallet, setWallet] = useState("");
  const [mode, setMode] = useState<"id" | "wallet">("id");
  const router = useRouter();

  function handleSearch() {
    if (mode === "id") {
      const id = parseInt(input);
      if (!isNaN(id) && id >= 0 && id <= 9999) router.push(`/specimen/${id}`);
    } else {
      if (wallet.startsWith("0x") && wallet.length === 42) router.push(`/wallet/${wallet}`);
    }
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#F7F5F2", fontFamily: "Inter, system-ui, sans-serif" }}>
      <SiteHeader />

      {/* Hero */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "72px 32px 80px", display: "grid", gridTemplateColumns: "1fr 480px", gap: 64, alignItems: "center" }}>
        
        {/* Left */}
        <div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, backgroundColor: "#EDE9E3", borderRadius: 100, padding: "6px 14px", marginBottom: 32 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "#C4832A" }} />
            <span style={{ fontFamily: "Inter, sans-serif", fontSize: 11, fontWeight: 500, color: "#7A7163", letterSpacing: "0.08em" }}>10,000 ON-CHAIN SPECIMENS · ETHEREUM MAINNET</span>
          </div>

          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 76, fontWeight: 800, lineHeight: 1, color: "#1C1A17", letterSpacing: "-0.04em", marginBottom: 24 }}>
            EVERY<br />
            NORMIE<br />
            HAS A<br />
            <span style={{ color: "#C4832A" }}>GENOME.</span>
          </h1>

          <p style={{ fontFamily: "Inter, sans-serif", fontSize: 16, color: "#7A7163", lineHeight: 1.6, maxWidth: 440, marginBottom: 40, fontWeight: 400 }}>
            The complete trait atlas for the Normies collection. 
            DNA cards, live rarity data, sibling finder — 
            all computed from Ethereum mainnet in real time.
          </p>

          {/* Search widget */}
          <div style={{ backgroundColor: "#FFFFFF", border: "1px solid #E5E0D8", borderRadius: 12, overflow: "hidden", maxWidth: 480, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
            <div style={{ display: "flex", borderBottom: "1px solid #E5E0D8" }}>
              {(["id", "wallet"] as const).map((m) => (
                <button key={m} onClick={() => setMode(m)} style={{
                  flex: 1, padding: "10px 0",
                  fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 600,
                  letterSpacing: "0.06em", textTransform: "uppercase",
                  border: "none", cursor: "pointer",
                  backgroundColor: mode === m ? "#1C1A17" : "transparent",
                  color: mode === m ? "#F7F5F2" : "#7A7163",
                  transition: "all 0.15s",
                }}>
                  By {m === "id" ? "ID" : "Wallet"}
                </button>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <input
                style={{ flex: 1, padding: "14px 16px", border: "none", outline: "none", fontFamily: "Inter, sans-serif", fontSize: 14, color: "#1C1A17", backgroundColor: "transparent", }}
                placeholder={mode === "id" ? "Enter token ID  0 – 9999" : "0x wallet address"}
                value={mode === "id" ? input : wallet}
                onChange={(e) => mode === "id" ? setInput(e.target.value) : setWallet(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
              <button onClick={handleSearch} style={{
                margin: 6, padding: "10px 20px",
                backgroundColor: "#C4832A", color: "#fff",
                border: "none", borderRadius: 8, cursor: "pointer",
                fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 700,
                letterSpacing: "0.04em",
              }}>
                INSPECT →
              </button>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: "flex", gap: 40, marginTop: 36 }}>
            {[["10,000", "Specimens"], ["8", "Trait Axes"], ["Live", "On-Chain Data"]].map(([val, label]) => (
              <div key={label}>
                <div style={{ fontFamily: "Syne, sans-serif", fontSize: 26, fontWeight: 800, color: "#1C1A17", letterSpacing: "-0.02em" }}>{val}</div>
                <div style={{ fontFamily: "Inter, sans-serif", fontSize: 11, color: "#7A7163", fontWeight: 500, marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Live specimen panel */}
        <div style={{ backgroundColor: "#FFFFFF", borderRadius: 16, border: "1px solid #E5E0D8", overflow: "hidden", boxShadow: "0 8px 40px rgba(0,0,0,0.08)" }}>
          {/* Panel header */}
          <div style={{ padding: "16px 20px", borderBottom: "1px solid #F0EDE6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#5C7A3E" }} />
              <span style={{ fontFamily: "Inter, sans-serif", fontSize: 11, fontWeight: 600, color: "#7A7163", letterSpacing: "0.06em" }}>SPECIMEN GALLERY</span>
            </div>
            <span style={{ fontFamily: "Inter, sans-serif", fontSize: 11, color: "#C4832A", fontWeight: 600 }}>NORMIES ATLAS</span>
          </div>

          {/* Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1, backgroundColor: "#E5E0D8" }}>
            {FEATURED.map((id) => (
              <Link key={id} href={`/specimen/${id}`} style={{ textDecoration: "none", display: "block", backgroundColor: "#FFFFFF" }}>
                <div style={{ padding: "20px 16px", display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <img src={imageUrl(id)} alt={`#${id}`} width={88} height={88} style={{ imageRendering: "pixelated", display: "block" }} />
                  <span style={{ fontFamily: "Inter, sans-serif", fontSize: 11, color: "#7A7163", marginTop: 8, fontWeight: 500 }}>#{id}</span>
                </div>
              </Link>
            ))}
          </div>

          {/* Panel footer */}
          <div style={{ padding: "12px 20px", borderTop: "1px solid #F0EDE6", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: "Inter, sans-serif", fontSize: 10, color: "#7A7163" }}>Click any specimen to inspect</span>
            <Link href="/explorer" style={{ fontFamily: "Inter, sans-serif", fontSize: 11, fontWeight: 600, color: "#C4832A", textDecoration: "none" }}>
              Explore all →
            </Link>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section style={{ borderTop: "1px solid #E5E0D8", borderBottom: "1px solid #E5E0D8", backgroundColor: "#FFFFFF" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(3, 1fr)" }}>
          {[
            { num: "01", title: "DNA Card", desc: "Full 8-trait record with live rarity percentages. The complete specimen file for any Normie.", href: "/specimen/42" },
            { num: "02", title: "Sibling Finder", desc: "Find Normies sharing 4+ traits. Ranked by similarity, loaded live from Ethereum.", href: "/siblings" },
            { num: "03", title: "Trait Explorer", desc: "Click any trait value — Type, Hair, Eyes — to see every matching specimen.", href: "/explorer" },
          ].map((item, i) => (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "block", padding: "36px 32px",
                borderRight: i < 2 ? "1px solid #E5E0D8" : "none",
                textDecoration: "none",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F7F5F2")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, fontWeight: 600, color: "#C4832A", letterSpacing: "0.14em", marginBottom: 10, textTransform: "uppercase" as const }}>
                {item.num} — {item.title}
              </div>
              <div style={{ fontFamily: "Syne, sans-serif", fontSize: 19, fontWeight: 700, color: "#1C1A17", marginBottom: 8 }}>
                {item.title}
              </div>
              <div style={{ fontFamily: "Fraunces, Georgia, serif", fontStyle: "italic", fontWeight: 300, fontSize: 14, color: "#7A7163", lineHeight: 1.65 }}>
                {item.desc}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: "Inter, sans-serif", fontSize: 11, color: "#7A7163" }}>
          Normies Atlas · Hackathon 2025 · Data from api.normies.art
        </span>
        <span style={{ fontFamily: "Inter, sans-serif", fontSize: 11, color: "#7A7163" }}>
          10,000 specimens · Ethereum Mainnet
        </span>
      </footer>
    </div>
  );
}