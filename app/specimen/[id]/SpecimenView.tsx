"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { fetchTraits, fetchOwner, fetchCanvasInfo, fetchVersionHistory, getTrait, imageUrl, NormieTraits } from "@/lib/normies";
import { getRarityEngine, getRarityPct, getRarityLabel, RarityMap } from "@/lib/rarity";

const TRAIT_TYPES = ["Type", "Gender", "Age", "Hair Style", "Facial Feature", "Eyes", "Expression", "Accessory"];

const F = {
  mono: "'DM Sans', sans-serif",
  display: "Syne, sans-serif",
  italic: "Fraunces, Georgia, serif",
};

export default function SpecimenView({ id }: { id: number }) {
  const router = useRouter();
  const [traits, setTraits] = useState<NormieTraits | null>(null);
  const [owner, setOwner] = useState<string | null>(null);
  const [canvas, setCanvas] = useState<any>(null);
  const [rarityMap, setRarityMap] = useState<RarityMap | null>(null);
  const [loading, setLoading] = useState(true);
  const [navId, setNavId] = useState(String(id));

  useEffect(() => {
    setLoading(true);
    setTraits(null);
    Promise.all([
      fetchTraits(id),
      fetchOwner(id).catch(() => null),
      fetchCanvasInfo(id).catch(() => null),
      getRarityEngine(),
    ]).then(([t, o, c, r]) => {
      setTraits(t);
      setOwner((o as any)?.owner ?? null);
      setCanvas(c);
      setRarityMap(r);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "80px 32px", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#C4832A", animation: "pulse 1s infinite" }} />
        <span style={{ fontFamily: F.mono, fontSize: 13, color: "#7A7163" }}>Loading specimen {id}…</span>
      </div>
    );
  }

  if (!traits) {
    return (
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "80px 32px", fontFamily: F.mono, color: "#7A7163" }}>
        Specimen #{id} not found.
      </div>
    );
  }

  const overallPcts = traits.attributes.map((a) => rarityMap ? getRarityPct(rarityMap, a.trait_type, a.value) : 0);
  const avgRarity = Math.round(overallPcts.reduce((a, b) => a + b, 0) / overallPcts.length);
  const rarestTrait = traits.attributes.reduce(
    (min, a) => {
      const pct = rarityMap ? getRarityPct(rarityMap, a.trait_type, a.value) : 100;
      return pct < min.pct ? { trait: a, pct } : min;
    },
    { trait: traits.attributes[0], pct: 101 }
  );

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 32px" }}>

      {/* Breadcrumb + nav */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 36 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: F.mono, fontSize: 12, color: "#7A7163" }}>
          <Link href="/" style={{ textDecoration: "none", color: "#7A7163" }}>Atlas</Link>
          <span>/</span>
          <span style={{ color: "#C4832A", fontWeight: 600 }}>Specimen #{String(id).padStart(4, "0")}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={() => router.push(`/specimen/${Math.max(0, id - 1)}`)}
            style={{ fontFamily: F.mono, fontSize: 12, padding: "6px 14px", border: "1px solid #E5E0D8", backgroundColor: "transparent", cursor: "pointer", borderRadius: 6, color: "#7A7163" }}>
            ← Prev
          </button>
          <input
            type="number"
            value={navId}
            onChange={(e) => setNavId(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const n = parseInt(navId);
                if (!isNaN(n) && n >= 0 && n <= 9999) router.push(`/specimen/${n}`);
              }
            }}
            style={{ width: 72, textAlign: "center", fontFamily: F.mono, fontSize: 12, padding: "6px 8px", border: "1px solid #E5E0D8", borderRadius: 6, outline: "none", backgroundColor: "#fff" }}
          />
          <button onClick={() => router.push(`/specimen/${Math.min(9999, id + 1)}`)}
            style={{ fontFamily: F.mono, fontSize: 12, padding: "6px 14px", border: "1px solid #E5E0D8", backgroundColor: "transparent", cursor: "pointer", borderRadius: 6, color: "#7A7163" }}>
            Next →
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 32 }}>

        {/* Left panel */}
        <div>
          <div style={{ backgroundColor: "#FFFFFF", border: "1px solid #E5E0D8", borderRadius: 12, overflow: "hidden" }}>
            <div style={{ padding: "12px 16px", borderBottom: "1px solid #F0EDE6", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: F.mono, fontSize: 10, color: "#7A7163", fontWeight: 500, letterSpacing: "0.08em" }}>SPECIMEN</span>
              <span style={{ fontFamily: F.mono, fontSize: 11, color: "#C4832A", fontWeight: 700 }}>#{String(id).padStart(4, "0")}</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 32, backgroundColor: "#F7F5F2" }}>
              <img src={imageUrl(id)} alt={`Normie #${id}`} width={180} height={180} style={{ imageRendering: "pixelated", display: "block" }} />
            </div>

            <div style={{ padding: "12px 16px", borderTop: "1px solid #F0EDE6" }}>
              <div style={{ fontFamily: F.mono, fontSize: 13, fontWeight: 600, color: "#1C1A17" }}>
                {getTrait(traits, "Type")} · {getTrait(traits, "Gender")} · {getTrait(traits, "Age")}
              </div>
              <div style={{ fontFamily: F.italic, fontStyle: "italic", fontSize: 13, color: "#7A7163", marginTop: 2 }}>
                {getTrait(traits, "Expression")}
              </div>
            </div>

            {rarityMap && (
              <div style={{ padding: "12px 16px", borderTop: "1px solid #F0EDE6" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontFamily: F.mono, fontSize: 10, color: "#7A7163", letterSpacing: "0.06em" }}>AVG RARITY</span>
                  <span style={{ fontFamily: F.mono, fontSize: 11, fontWeight: 700, color: getRarityLabel(avgRarity).color }}>{avgRarity}% · {getRarityLabel(avgRarity).label}</span>
                </div>
                <div style={{ height: 3, backgroundColor: "#F0EDE6", borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${avgRarity}%`, backgroundColor: getRarityLabel(avgRarity).color, transition: "width 0.7s" }} />
                </div>
              </div>
            )}

            {owner && (
              <div style={{ padding: "12px 16px", borderTop: "1px solid #F0EDE6" }}>
                <div style={{ fontFamily: F.mono, fontSize: 10, color: "#7A7163", letterSpacing: "0.06em", marginBottom: 4 }}>OWNER</div>
                <div style={{ fontFamily: F.mono, fontSize: 11, color: "#1C1A17" }}>{owner.slice(0, 6)}…{owner.slice(-4)}</div>
              </div>
            )}

            {canvas && (
              <div style={{ padding: "12px 16px", borderTop: "1px solid #F0EDE6", display: "flex", gap: 20 }}>
                {[["Level", canvas.level], ["Action Pts", canvas.action_points], ["Canvas", canvas.customized ? "Custom" : "Original"]].map(([label, val]) => (
                  <div key={String(label)}>
                    <div style={{ fontFamily: F.mono, fontSize: 10, color: "#7A7163", letterSpacing: "0.06em" }}>{label}</div>
                    <div style={{ fontFamily: F.mono, fontSize: 13, fontWeight: 600, color: "#1C1A17", marginTop: 2 }}>{String(val)}</div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ padding: "12px 16px", borderTop: "1px solid #F0EDE6", display: "flex", gap: 8 }}>
              <a href={`https://api.normies.art/normie/${id}/image.svg`} target="_blank" rel="noopener noreferrer" style={{ fontFamily: F.mono, fontSize: 11, color: "#7A7163", textDecoration: "none", padding: "6px 12px", border: "1px solid #E5E0D8", borderRadius: 6, flex: 1, textAlign: "center" as const }}>SVG ↓</a>
              <a href={`https://api.normies.art/normie/${id}/image.png`} target="_blank" rel="noopener noreferrer" style={{ fontFamily: F.mono, fontSize: 11, color: "#7A7163", textDecoration: "none", padding: "6px 12px", border: "1px solid #E5E0D8", borderRadius: 6, flex: 1, textAlign: "center" as const }}>PNG ↓</a>
            </div>
          </div>

          <Link href={`/siblings?id=${id}`} style={{ display: "block", marginTop: 10, textAlign: "center", padding: "10px", backgroundColor: "#1C1A17", color: "#F7F5F2", borderRadius: 8, fontFamily: F.mono, fontSize: 12, fontWeight: 600, textDecoration: "none", letterSpacing: "0.04em" }}>
            Find Siblings →
          </Link>
        </div>

        {/* Right: traits + rarity */}
        <div>
          <div style={{ fontFamily: F.mono, fontSize: 10, color: "#7A7163", letterSpacing: "0.12em", marginBottom: 16, textTransform: "uppercase" as const }}>Taxonomic Record — 8 Trait Axes</div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 24 }}>
            {TRAIT_TYPES.map((t) => {
              const val = getTrait(traits, t);
              const pct = rarityMap ? getRarityPct(rarityMap, t, val) : undefined;
              const { color, label } = pct !== undefined ? getRarityLabel(pct) : { color: "#7A7163", label: "" };
              return (
                <div key={t} style={{ backgroundColor: "#FFFFFF", border: "1px solid #E5E0D8", borderRadius: 8, padding: "10px 12px", cursor: "pointer" }}
                  onClick={() => router.push(`/explorer?trait=${encodeURIComponent(t)}&value=${encodeURIComponent(val)}`)}>
                  <div style={{ fontFamily: F.mono, fontSize: 9, color: "#7A7163", letterSpacing: "0.1em", textTransform: "uppercase" as const, marginBottom: 4 }}>{t}</div>
                  <div style={{ fontFamily: F.mono, fontSize: 13, fontWeight: 600, color: "#1C1A17" }}>{val}</div>
                  {pct !== undefined && (
                    <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4 }}>
                      <div style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: color, boxShadow: `0 0 8px ${color}, 0 0 14px ${color}50` }} />
                      <span style={{ fontFamily: F.mono, fontSize: 9, color }}>{pct}% · {label}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {rarityMap && (
            <div style={{ backgroundColor: "#FFFFFF", border: "1px solid #E5E0D8", borderRadius: 12, padding: 20 }}>
              <div style={{ fontFamily: F.mono, fontSize: 10, color: "#7A7163", letterSpacing: "0.1em", textTransform: "uppercase" as const, marginBottom: 16 }}>Rarity Profile</div>
              <div style={{ display: "flex", flexDirection: "column" as const, gap: 12 }}>
                {traits.attributes.map((a) => {
                  const pct = getRarityPct(rarityMap, a.trait_type, a.value);
                  const { color } = getRarityLabel(pct);
                  return (
                    <div key={a.trait_type}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <span style={{ fontFamily: F.mono, fontSize: 11, color: "#7A7163" }}>{a.trait_type}</span>
                        <span style={{ fontFamily: F.mono, fontSize: 11, fontWeight: 600, color }}>{a.value} · {pct}%</span>
                      </div>
                      <div style={{ height: 3, backgroundColor: "#F0EDE6", borderRadius: 2, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, backgroundColor: color, transition: "width 0.7s" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ fontFamily: F.italic, fontStyle: "italic", fontSize: 12, color: "#7A7163", marginTop: 14 }}>
                Based on live sampling of 200 random specimens from the on-chain collection.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}