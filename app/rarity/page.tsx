"use client";
import { useEffect, useState } from "react";
import SiteHeader from "@/components/SiteHeader";
import { getRarityEngine, getRarityLabel, RarityMap } from "@/lib/rarity";

const TRAIT_TYPES = ["Type", "Gender", "Age", "Hair Style", "Facial Feature", "Eyes", "Expression", "Accessory"];
const F = { body: "'DM Sans', system-ui, sans-serif", display: "Syne, sans-serif", italic: "Fraunces, Georgia, serif" };

export default function RarityPage() {
  const [rarityMap, setRarityMap] = useState<RarityMap | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTrait, setSelectedTrait] = useState("Type");

  useEffect(() => { getRarityEngine().then((m) => { setRarityMap(m); setLoading(false); }); }, []);

  const traitData = rarityMap && rarityMap[selectedTrait]
    ? Object.entries(rarityMap[selectedTrait])
        .map(([value, count]) => {
          const total = Object.values(rarityMap[selectedTrait]).reduce((a, b) => a + b, 0);
          return { value, pct: Math.round((count / total) * 100) };
        })
        .sort((a, b) => a.pct - b.pct)
    : [];

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#F7F5F2" }}>
      <SiteHeader />
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 32px" }}>
        <div style={{ fontFamily: F.body, fontSize: 10, fontWeight: 700, color: "#C4832A", letterSpacing: "0.18em", textTransform: "uppercase" as const, marginBottom: 8 }}>Rarity Index</div>
        <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 80, fontWeight: 800, lineHeight: 0.92, color: "#1C1A17", letterSpacing: "-0.04em", marginBottom: 24 }}>
  EVERY<br />
  <span style={{ WebkitTextStroke: "2px #1C1A17", color: "transparent" }}>NORMIE</span><br />
  HAS A<br />
  <span style={{ color: "#C4832A" }}>GENOME.</span>
</h1>
        <p style={{ fontFamily: F.italic, fontStyle: "italic", fontSize: 14, color: "#7A7163", marginBottom: 32 }}>Live rarity computed by sampling 200 random specimens from the on-chain collection.</p>

        {loading ? (
          <div style={{ backgroundColor: "#fff", border: "1px solid #E5E0D8", borderRadius: 12, padding: 40, textAlign: "center" as const }}>
            <div style={{ fontFamily: F.body, fontSize: 14, color: "#7A7163", marginBottom: 8 }}>Sampling collection…</div>
            <div style={{ fontFamily: F.italic, fontStyle: "italic", fontSize: 13, color: "#B0A99F" }}>Fetching 200 specimens from Ethereum mainnet</div>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 20 }}>
            {/* Sidebar */}
            <div style={{ backgroundColor: "#fff", border: "1px solid #E5E0D8", borderRadius: 12, padding: 8, height: "fit-content" }}>
              {TRAIT_TYPES.map((t) => (
                <button key={t} onClick={() => setSelectedTrait(t)} style={{
                  width: "100%", textAlign: "left" as const, fontFamily: F.body, fontSize: 13, fontWeight: selectedTrait === t ? 700 : 400,
                  padding: "9px 12px", borderRadius: 8, border: "none", cursor: "pointer",
                  backgroundColor: selectedTrait === t ? "#FEF3E7" : "transparent",
                  color: selectedTrait === t ? "#C4832A" : "#7A7163",
                  transition: "all 0.15s", marginBottom: 2,
                }}>{t}</button>
              ))}
            </div>

            {/* Data */}
            <div>
              <div style={{ backgroundColor: "#fff", border: "1px solid #E5E0D8", borderRadius: 12, padding: 24, marginBottom: 12 }}>
                <div style={{ fontFamily: F.body, fontSize: 10, fontWeight: 700, color: "#7A7163", letterSpacing: "0.12em", textTransform: "uppercase" as const, marginBottom: 20 }}>
                  {selectedTrait} — Rarity Distribution ({traitData.length} values)
                </div>
                <div style={{ display: "flex", flexDirection: "column" as const, gap: 14 }}>
                  {traitData.map(({ value, pct }) => {
                    const { color, label } = getRarityLabel(pct);
                    return (
                      <div key={value}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: color, boxShadow: `0 0 6px ${color}` }} />
                            <span style={{ fontFamily: F.body, fontSize: 13, color: "#1C1A17", fontWeight: 500 }}>{value}</span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <span style={{ fontFamily: F.body, fontSize: 11, color, fontWeight: 700 }}>{label}</span>
                            <span style={{ fontFamily: F.body, fontSize: 13, fontWeight: 700, color: "#1C1A17", minWidth: 36, textAlign: "right" as const }}>{pct}%</span>
                          </div>
                        </div>
                        <div style={{ height: 4, backgroundColor: "#F0EDE6", borderRadius: 2, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${pct}%`, backgroundColor: color, transition: "width 0.7s", boxShadow: `0 0 8px ${color}40` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Legend */}
              <div style={{ backgroundColor: "#fff", border: "1px solid #E5E0D8", borderRadius: 12, padding: "14px 20px", display: "flex", gap: 28, flexWrap: "wrap" as const }}>
                {[
                  { label: "Legendary", color: "#C4832A", range: "≤5%" },
                  { label: "Rare", color: "#5C7A3E", range: "6–15%" },
                  { label: "Uncommon", color: "#4A6B8A", range: "16–35%" },
                  { label: "Common", color: "#7A7163", range: ">35%" },
                ].map((r) => (
                  <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: r.color, boxShadow: `0 0 6px ${r.color}` }} />
                    <div>
                      <div style={{ fontFamily: F.body, fontSize: 11, fontWeight: 700, color: r.color }}>{r.label}</div>
                      <div style={{ fontFamily: F.body, fontSize: 10, color: "#7A7163" }}>{r.range}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}