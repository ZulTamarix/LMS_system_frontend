
import { ReactNode } from "react";

type CardItem = {
    id: number | string;
    header?: string;
    headerColor: string;
    icon: ReactNode;
    iconColor: string;
    title?: string;
    subtitle?: string;
    subtitleLabel?: string;
    subtitleLabel_color?: string;
    content: ReactNode;
    action: ReactNode;
};

type Props = {
    items: CardItem[];
    columns?: 1 | 2 | 3 | 4;
};

const gridColumns = {
    1: "md:grid-cols-1",
    2: "md:grid-cols-2",
    3: "md:grid-cols-2 xl:grid-cols-3",
    4: "md:grid-cols-2 xl:grid-cols-4",
};

export default function CardBase({ items, columns = 3 }: Props) {
    return (
        <div className={`grid grid-cols-1 gap-5 ${gridColumns[columns]}`}>
            {items.map((item) => (
                <article key={item.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">

                    {/* Header */}
                    <div className={`px-5 py-2.5 text-center text-base font-bold tracking-wide text-white ${item.headerColor}`}>
                        {item.header}
                    </div>

                    <div className="flex flex-1 flex-col p-5">

                        {/* Icon + Title */}
                        <div className="flex items-center gap-4">
                            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${item.iconColor}`}>
                                {item.icon}
                            </div>

                            <div className="min-w-0 flex-1">
                                <h3 className={`line-clamp-2 text-lg font-bold leading-snug text-slate-900 ${
                                    columns >= 3 ? "min-h-[3rem]" : ""
                                }`}>
                                    {item.title}
                                </h3>

                                {(item.subtitleLabel || item.subtitle) && (
                                    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                                        {item.subtitleLabel && (
                                            <span className={`rounded-md px-2 py-0.5 font-semibold ${item.subtitleLabel_color}`}>
                                                {item.subtitleLabel}
                                            </span>
                                        )}

                                        {item.subtitle && (
                                            <span className="text-slate-700">
                                                {item.subtitle}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Content */}
                        {item.content}

                        {/* Action */}
                        <div className="mt-auto pt-5">
                            {item.action}
                        </div>
                    </div>
                </article>
            ))}
        </div>
    );
}
