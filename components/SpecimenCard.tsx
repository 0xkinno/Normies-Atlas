"use client";
import Link from "next/link";
import { NormieTraits, getTrait, imageUrl } from "@/lib/normies";
import { RarityMap, getRarityPct, getRarityLabel } from "@/lib/rarity";

interface Props {
  id: number;
  traits: NormieTraits;
  rarityMap?: RarityMap;
  compact?: boolean;
}

export default function SpecimenCard({ id, traits, rarityMap, compact = false }: Props) {
  const type = getTrait(traits, "Type");
  const gender = getTrait(traits, "Gender");
  const age = getTrait(traits, "Age");
  const expression = getTrait(traits, "Expression");

  const keyTraits = ["Hair Style", "Eyes", "Facial Feature", "Accessory"];

  // Compute overall rarity score (avg of all trait rarities)
  let rarityScore = 0;
  if (rarityMap) {
    const pcts = traits.attributes.map((a) =>
      getRarityPct(rarityMap, a.trait_type, a.value)
    );
    rarityScore = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);
  }

  return (
    <Link href={`/specimen/${id}`} className="block group">
      <div className="border border-line bg-card hover:border-amber transition-all duration-200 hover:shadow-[0_4px_24px_rgba(196,131,42,0.12)]">
        {/* Specimen header */}
        <div className="border-b border-line px-3 py-2 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
            Specimen
          </span>
          <span className="font-mono text-[10px] font-medium text-amber">
            #{String(id).padStart(4, "0")}
          </span>
        </div>

        {/* Image */}
        <div className="relative bg-paper flex items-center justify-center p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl(id)}
            alt={`Normie #${id}`}
            width={compact ? 100 : 140}
            height={compact ? 100 : 140}
            className="block"
            style={{ imageRendering: "pixelated" }}
          />
          {rarityMap && rarityScore > 0 && (
            <div
              className="absolute top-2 right-2 font-mono text-[9px] px-1.5 py-0.5 border"
              style={{
                ...getRarityLabel(rarityScore),
                borderColor: getRarityLabel(rarityScore).color,
                color: getRarityLabel(rarityScore).color,
              }}
            >
              {getRarityLabel(rarityScore).label}
            </div>
          )}
        </div>

        {/* Identity line */}
        <div className="px-3 py-2 border-t border-line">
          <div className="font-mono text-xs text-ink font-medium">
            {type} · {gender} · {age}
          </div>
          <div className="font-mono text-[10px] text-muted mt-0.5">{expression}</div>
        </div>

        {/* Key traits — only in non-compact */}
        {!compact && (
          <div className="px-3 pb-3 grid grid-cols-2 gap-1">
            {keyTraits.map((t) => (
              <div key={t} className="bg-paper border border-line px-2 py-1">
                <div className="font-mono text-[9px] text-muted uppercase tracking-wider">{t}</div>
                <div className="font-mono text-[10px] text-ink font-medium truncate">
                  {getTrait(traits, t)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}