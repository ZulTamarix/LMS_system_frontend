import { ArrowRight } from "lucide-react";

interface Props {
  date: {
    start: string;
    end: string;
  };
  setDate: (date: { start: string; end: string }) => void;
}

export function Report_DateRange({ date, setDate }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="date"
        value={date.start}
        onChange={(e) => setDate({ ...date, start: e.target.value })}
        className="px-3 h-10 rounded-xl text-white bg-primary [&::-webkit-calendar-picker-indicator]:invert"
      />

      <ArrowRight size={24} strokeWidth={4} />

      <input
        type="date"
        value={date.end}
        min={date.start}
        onChange={(e) => setDate({ ...date, end: e.target.value })}
        className="px-3 h-10 rounded-xl text-white bg-primary [&::-webkit-calendar-picker-indicator]:invert"
      />
    </div>
  );
}