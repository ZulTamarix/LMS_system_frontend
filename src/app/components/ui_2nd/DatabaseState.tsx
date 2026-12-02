import { SearchX, Wallet } from "lucide-react";

type Props = {
    spinner: boolean;
    filteredDatabase: any[];
    searchDatabase?: string;
    label: string;
    description: string;
    searchDescription?: string;
};

export default function DatabaseState({ spinner, filteredDatabase, searchDatabase = "", label, description, searchDescription = "Try a different search." }: Props) {
    
    if (spinner) {
        return (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
                {[1, 2, 3].map((n) => (
                    <div key={n} className="h-60 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
                ))}
            </div>
        );
    }

    if (filteredDatabase.length === 0) {
        return (
            <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-500 shadow-sm ring-1 ring-slate-200">
                    <SearchX size={28}/>
                </div>

                <p className="mt-4 text-base font-semibold text-slate-900">
                    {searchDatabase ? `No ${label} match your search` : `No ${label} yet`}
                </p>

                <p className="mt-1 max-w-xs text-sm text-slate-600">
                    {searchDatabase ? searchDescription : description}
                </p>
            </div>
        );
    }

    return null;
}