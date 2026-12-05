type Props = {
  segments: { value: number; color: string }[];
  centerValue: string;
  centerLabel: string;
};

export default function Donut({
  segments,
  centerValue,
  centerLabel,
}: Props) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, s) => sum + s.value, 0);

  let offset = 0;

  return (
    <div className="relative h-44 w-44 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="11"
        />

        {total > 0 &&
          segments.map((s, i) => {
            if (s.value <= 0) return null;

            const length = (s.value / total) * circumference;
            const gap = segments.filter((x) => x.value > 0).length > 1 ? 1.5 : 0;

            const el = (
              <circle
                key={i}
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={s.color}
                strokeWidth="11"
                strokeDasharray={`${Math.max(length - gap, 0)} ${circumference}`}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
              />
            );

            offset += length;
            return el;
          })}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-slate-900">
          {centerValue}
        </span>
        <span className="text-xs text-slate-500">{centerLabel}</span>
      </div>
    </div>
  );
}
