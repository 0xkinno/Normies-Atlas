interface Props {
    pct: number;
    color?: string;
  }
  
  export default function RarityBar({ pct, color = "#C4832A" }: Props) {
    return (
      <div className="w-full h-0.5 bg-line rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    );
  }