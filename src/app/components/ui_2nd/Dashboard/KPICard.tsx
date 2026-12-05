import { useNavigate } from "react-router";
import { ArrowRight, type LucideIcon } from "lucide-react";

type Props = {
  icon: LucideIcon;
  tile: string;
  value: string | number;
  label: string;
  linkText: string;
  path: string;
};

export default function KpiCard({
  icon: Icon,
  tile,
  value,
  label,
  linkText,
  path,
}: Props) {
  const navigate = useNavigate();

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-1 items-center gap-4">
        <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${tile}`}>
          <Icon className="h-6 w-6" />
        </div>

        <div className="min-w-0">
          <p className="text-3xl font-bold leading-none text-slate-900">
            {value}
          </p>
          <p className="mt-1.5 min-h-[40px] text-sm text-slate-500">
            {label}
          </p>
        </div>
      </div>

      <a
        onClick={() => navigate(path)}
        className="mt-5 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
      >
        {linkText}
        <ArrowRight className="h-4 w-4" />
      </a>
    </div>
  );
}
