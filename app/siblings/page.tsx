"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { fetchTraits, getTrait, imageUrl, NormieTraits } from "@/lib/normies";

const F = { body: "'DM Sans', system-ui, sans-serif", display: "Syne, sans-serif", italic: "Fraunces, Georgia, serif" };

function SiblingsInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [inputId, setInputId] = useState(searchParams.get("id") || "");
  const [source, setSource] = useState<{ id: number; traits: NormieTraits } | null>(null);
  const [siblings, setSiblings] = useState<{ id: number; traits: NormieTraits; shared: number; sharedNames: string[] }[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const id = searchParams.get("id");
    if (id) findSiblings(parseInt(id));
  }, []);

  async function findSiblings(id: number) {
    if (isNaN(id) || id < 0 || id > 9999) return;
    setLoading(true); setSiblings([]); setProgress(0);
    try {
      const sourceTraits = await fetchTraits(id);
      setSource({ id, traits: sourceTraits });
      const found: typeof siblings = [];
      const checked = new Set<number>([id]);
      const SAMPLES = 150;
      for (let i = 0; i < SAMPLES; i += 6) {
        const batch: number[] = [];
        for (let j = 0; j < 6; j++) {
          let rid = Math.floor(Math.random() * 10000);
          while (checked.has(rid)) rid = Math.floor(Math.random() * 10000);
          checked.add(rid); batch.push(rid);
        }
        await Promise.all(batch.map(async (rid) => {
          try {
            const t = await fetchTraits(rid);
            const shared = t.attributes.filter((a) =>
              sourceTraits.attributes.some((s) => s.trait_type === a.trait_type && s.value === a.value)
            );
            if (shared.length >= 3) found.push({ id: rid, traits: t, shared: shared.length, sharedNames: shared.map((a) => a.trait_type) });
          } catch {}
        }));
        found.sort((a, b) => b.shared - a.shared);
        setSiblings([...found]);
        setProgress(Math.round(((i + 6) / SAMPLES) * 100));
        await new Promise((r) => setTimeout(r, 200));
      }
    } catch {}
    setLoading(false);
  }

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 32px" }}>
      <div style={{ fontFamily: F.body, fontSize: 10, fontWeight: 700, color: "#C4832A", letterSpacing: "0.18em", textTransform: "uppercase" as const, marginBottom: 8 }}>Sibling Finder</div>
      <h1 style={{ fontFamily: F.display, fontSize: 40, fontWeight: 800, color: "#1C1A17", marginBottom: 8, letterSpacing: "-0.02em" }}>Trait Genealogy</h1>
      <p style={{ fontFamily: F.italic, fontStyle: "italic", fontSize: 14, color: "#7A7163", marginBottom: 32 }}>Find specimens that share the most traits with any Normie. Genetic relatives, ranked by similarity.</p>

      {/* Search */}
      <div style={{ backgroundColor: "#fff", border: "1px solid #E5E0D8", borderRadius: 12, padding: 20, marginBottom: 28, display: "flex", gap: 12, alignItems: "flex-end" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: F.body, fontSize: 10, fontWeight: 700, color: "#7A7163", letterSpacing: "0.12em", textTransform: "uppercase" as const, marginBottom: 8 }}>Specimen ID</div>
          <input
            type="number" min={0} max={9999} value={inputId}
            onChange={(e) => setInputId(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { router.push(`/siblings?id=${inputId}`); findSiblings(parseInt(inputId)); } }}
            placeholder="0 – 9999"
            style={{ width: "100%", fontFamily: F.body, fontSize: 14, padding: "11px 14px", border: "1px solid #E5E0D8", borderRadius: 8, outline: "none", color: "#1C1A17" }}
          />
        </div>
        <button
          onClick={() => { router.push(`/siblings?id=${inputId}`); findSiblings(parseInt(inputId)); }}
          disabled={loading}
          style={{ fontFamily: F.body, fontSize: 13, fontWeight: 700, padding: "11px 24px", backgroundColor: loading ? "#E5E0D8" : "#1C1A17", color: loading ? "#7A7163" : "#fff", border: "none", borderRadius: 8, cursor: loading ? "not-allowed" : "pointer", whiteSpace: "nowrap" as const }}
        >
          {loading ? `Scanning… ${progress}%` : "Find Relatives →"}
        </button>
      </div>

      {source && (
        <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 24 }}>
          {/* Source */}
          <div>
            <div style={{ fontFamily: F.body, fontSize: 10, fontWeight: 700, color: "#7A7163", letterSpacing: "0.12em", textTransform: "uppercase" as const, marginBottom: 10 }}>Source Specimen</div>
            <div style={{ backgroundColor: "#fff", border: "2px solid #C4832A", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ padding: "10px 14px", borderBottom: "1px solid #F0EDE6", display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontFamily: F.body, fontSize: 10, color: "#7A7163" }}>Reference</span>
                <span style={{ fontFamily: F.body, fontSize: 11, color: "#C4832A", fontWeight: 700 }}>#{source.id}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "center", padding: 24, backgroundColor: "#F7F5F2" }}>
                <img src={imageUrl(source.id)} alt={`#${source.id}`} width={140} height={140} style={{ imageRendering: "pixelated" }} />
              </div>
              <div style={{ padding: "12px 14px" }}>
                {source.traits.attributes.map((a) => (
                  <div key={a.trait_type} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderBottom: "1px solid #F7F5F2" }}>
                    <span style={{ fontFamily: F.body, fontSize: 11, color: "#7A7163" }}>{a.trait_type}</span>
                    <span style={{ fontFamily: F.body, fontSize: 11, color: "#1C1A17", fontWeight: 600 }}>{a.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Siblings grid */}
          <div>
            <div style={{ fontFamily: F.body, fontSize: 10, fontWeight: 700, color: "#7A7163", letterSpacing: "0.12em", textTransform: "uppercase" as const, marginBottom: 10 }}>
              {siblings.length > 0 ? `${siblings.length} Relatives · Sorted by Similarity` : loading ? "Scanning collection…" : "No results yet"}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              {siblings.map(({ id, shared, sharedNames }) => (
                <Link key={id} href={`/specimen/${id}`} style={{ textDecoration: "none" }}>
                  <div style={{ backgroundColor: "#fff", border: "1px solid #E5E0D8", borderRadius: 10, overflow: "hidden", transition: "border-color 0.15s" }}>
                    <div style={{ display: "flex", gap: 12, padding: 12 }}>
                      <img src={imageUrl(id)} alt={`#${id}`} width={64} height={64} style={{ imageRendering: "pixelated", flexShrink: 0 }} />
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                          <span style={{ fontFamily: F.body, fontSize: 12, fontWeight: 700, color: "#C4832A" }}>#{id}</span>
                          <span style={{ fontFamily: F.body, fontSize: 10, backgroundColor: "#1C1A17", color: "#fff", padding: "2px 6px", borderRadius: 4 }}>{shared}/8</span>
                        </div>
                        {sharedNames.map((n) => (
                          <div key={n} style={{ fontFamily: F.body, fontSize: 10, color: "#7A7163", lineHeight: 1.6 }}>✓ {n}</div>
                        ))}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SiblingsPage() {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#F7F5F2" }}>
      <SiteHeader />
      <Suspense fallback={<div style={{ padding: 40, fontFamily: "'DM Sans', sans-serif", color: "#7A7163" }}>Loading…</div>}>
        <SiblingsInner />
      </Suspense>
    </div>
  );
}