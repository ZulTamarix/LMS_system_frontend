
import { LucideIcon } from "lucide-react";

type Props = {
    icon: LucideIcon;
    label: string;
    data: string | number;
};

export default function CardInfo({ icon: Icon, label, data }: Props) {
    return (
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-sm text-slate-600">
                <Icon size={14} className="text-slate-500" />
                {label}
            </div>

            <p className="mt-1 truncate text-base font-bold tabular-nums text-slate-900">
                {data}
            </p>
        </div>
    );
}
