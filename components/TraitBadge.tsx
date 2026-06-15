"use client";
import { getRarityLabel } from "@/lib/rarity";

interface Props {
  traitType: string;
  value: string;
  rarityPct?: number;
  onClick?: () => void;
}

export default function TraitBadge({ traitType, value, rarityPct, onClick }: Props) {
  const rarity = rarityPct !== undefined ? getRarityLabel(rarityPct) : null;

  return (
    <div
      onClick={onClick}
      className={`border border-line bg-card px-3 py-2 ${onClick ? "cursor-pointer hover:border-amber hover:bg-amber/5 transition-colors" : ""}`}
    >
      <div className="font-mono text-[10px] uppercase tracking-widest text-muted mb-1">
        {traitType}
      </div>
      <div className="font-mono text-sm font-medium text-ink">{value}</div>
      {rarity && rarityPct !== undefined && (
        <div className="flex items-center gap-1.5 mt-1">
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: rarity.color }}
          />
          <span className="font-mono text-[10px]" style={{ color: rarity.color }}>
            {rarityPct}% · {rarity.label}
          </span>
        </div>
      )}
    </div>
  );
}