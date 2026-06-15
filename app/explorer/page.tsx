"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { fetchTraits, imageUrl } from "@/lib/normies";
import { getRarityEngine, getRarityPct, RarityMap } from "@/lib/rarity";

const TRAIT_TYPES = ["Type", "Gender", "Age", "Hair Style", "Facial Feature", "Eyes", "Expression", "Accessory"];
const KNOWN_VALUES: Record<string, string[]> = {
  Type: ["Human", "Cat", "Alien", "Agent"],
  Gender: ["Male", "Female", "Non-Binary"],
  Age: ["Young", "Middle-Aged", "Old"],
  Expression: ["Happy", "Sad", "Angry", "Neutral", "Surprised", "Disgusted", "Fearful"],
};

const F = { body: "'DM Sans', system-ui, sans-serif", display: "Syne, sans-serif", italic: "Fraunces, Georgia, serif" };

function ExplorerInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [selectedTrait, setSelectedTrait] = useState(searchParams.get("trait") || "Type");
  const [selectedValue, setSelectedValue] = useState(searchParams.get("value") || "");
  const [customValue, setCustomValue] = useState("");
  const [results, setResults] = useState<{ id: number }[]>([]);
  const [loading, setLoading] = useState(false);
  const [rarityMap, setRarityMap] = useState<RarityMap | null>(null);

  useEffect(() => { getRarityEngine().then(setRarityMap); }, []);

  useEffect(() => {
    const v = searchParams.get("value");
    const t = searchParams.get("trait");
    if (v && t) { setSelectedTrait(t); setSelectedValue(v); }
  }, [searchParams]);

  useEffect(() => {
    if (selectedValue) searchByTrait(selectedTrait, selectedValue);
  }, [selectedValue]);

  async function searchByTrait(trait: string, value: string) {
    setLoading(true); setResults([]);
    const found: { id: number }[] = [];
    const checked = new Set<number>();
    while (found.length < 18 && checked.size < 400) {
      const batch: number[] = [];
      for (let i = 0; i < 8; i++) {
        let id = Math.floor(Math.random() * 10000);
        while (checked.has(id)) id = Math.floor(Math.random() * 10000);
        checked.add(id); batch.push(id);
      }
      await Promise.all(batch.map(async (id) => {
        try {
          const t = await fetchTraits(id);
          if (t.attributes.find((a) => a.trait_type === trait && a.value === value)) found.push({ id });
        } catch {}
      }));
      await new Promise((r) => setTimeout(r, 200));
    }
    setResults(found); setLoading(false);
  }

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 32px" }}>
      <div style={{ fontFamily: F.body, fontSize: 10, fontWeight: 700, color: "#C4832A", letterSpacing: "0.18em", textTransform: "uppercase" as const, marginBottom: 8 }}>Trait Explorer</div>
      <h1 style={{ fontFamily: F.display, fontSize: 40, fontWeight: 800, color: "#1C1A17", marginBottom: 8, letterSpacing: "-0.02em" }}>Genus Browser</h1>
      <p style={{ fontFamily: F.italic, fontStyle: "italic", fontSize: 14, color: "#7A7163", marginBottom: 32 }}>Browse the full taxonomy. Select a trait axis and value to see matching specimens.</p>

      <div style={{ backgroundColor: "#fff", border: "1px solid #E5E0D8", borderRadius: 12, padding: 24, marginBottom: 28 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          {/* Trait axis */}
          <div>
            <div style={{ fontFamily: F.body, fontSize: 10, fontWeight: 700, color: "#7A7163", letterSpacing: "0.12em", textTransform: "uppercase" as const, marginBottom: 10 }}>Trait Axis</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {TRAIT_TYPES.map((t) => (
                <button key={t} onClick={() => { setSelectedTrait(t); setSelectedValue(""); setResults([]); }} style={{
                  fontFamily: F.body, fontSize: 12, fontWeight: 500, padding: "8px 12px", textAlign: "left" as const,
                  border: "1px solid", borderColor: selectedTrait === t ? "#C4832A" : "#E5E0D8",
                  borderRadius: 8, cursor: "pointer",
                  backgroundColor: selectedTrait === t ? "#FEF3E7" : "transparent",
                  color: selectedTrait === t ? "#C4832A" : "#7A7163",
                  transition: "all 0.15s",
                }}>{t}</button>
              ))}
            </div>
          </div>
          {/* Value */}
          <div>
            <div style={{ fontFamily: F.body, fontSize: 10, fontWeight: 700, color: "#7A7163", letterSpacing: "0.12em", textTransform: "uppercase" as const, marginBottom: 10 }}>Value</div>
            {KNOWN_VALUES[selectedTrait] ? (
              <div style={{ display: "flex", flexDirection: "column" as const, gap: 6 }}>
                {KNOWN_VALUES[selectedTrait].map((v) => {
                  const pct = rarityMap ? getRarityPct(rarityMap, selectedTrait, v) : undefined;
                  return (
                    <button key={v} onClick={() => setSelectedValue(v)} style={{
                      fontFamily: F.body, fontSize: 13, padding: "9px 14px",
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                      border: "1px solid", borderColor: selectedValue === v ? "#C4832A" : "#E5E0D8",
                      borderRadius: 8, cursor: "pointer",
                      backgroundColor: selectedValue === v ? "#FEF3E7" : "#fff",
                      color: "#1C1A17", transition: "all 0.15s",
                    }}>
                      <span>{v}</span>
                      {pct !== undefined && <span style={{ fontSize: 11, color: "#7A7163", fontWeight: 600 }}>{pct}%</span>}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div>
                <input
                  placeholder={`Type ${selectedTrait} value…`}
                  value={customValue}
                  onChange={(e) => setCustomValue(e.target.value)}
                  style={{ width: "100%", fontFamily: F.body, fontSize: 13, padding: "10px 14px", border: "1px solid #E5E0D8", borderRadius: 8, outline: "none", marginBottom: 8 }}
                />
                <button onClick={() => setSelectedValue(customValue)} style={{
                  fontFamily: F.body, fontSize: 12, fontWeight: 700, padding: "9px 20px",
                  backgroundColor: "#1C1A17", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer",
                }}>Search</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      {(loading || results.length > 0) && (
        <div>
          <div style={{ fontFamily: F.body, fontSize: 11, color: "#7A7163", marginBottom: 16 }}>
            {loading ? "Sampling collection…" : `${results.length} specimens · ${selectedTrait}: ${selectedValue}`}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10 }}>
            {results.map(({ id }) => (
              <Link key={id} href={`/specimen/${id}`} style={{ textDecoration: "none" }}>
                <div style={{ backgroundColor: "#fff", border: "1px solid #E5E0D8", borderRadius: 10, padding: "14px 10px", display: "flex", flexDirection: "column" as const, alignItems: "center", transition: "border-color 0.15s" }}>
                  <img src={imageUrl(id)} alt={`#${id}`} width={80} height={80} style={{ imageRendering: "pixelated" }} />
                  <span style={{ fontFamily: F.body, fontSize: 11, color: "#7A7163", marginTop: 8, fontWeight: 500 }}>#{id}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ExplorerPage() {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#F7F5F2" }}>
      <SiteHeader />
      <Suspense fallback={<div style={{ padding: 40, fontFamily: "'DM Sans', sans-serif", color: "#7A7163" }}>Loading…</div>}>
        <ExplorerInner />
      </Suspense>
    </div>
  );
}