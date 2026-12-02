type Props = {
    filteredDatabase: any[];
    label: string;
    searchDatabase?: string;
};

export default function ResultCount({
    filteredDatabase,
    label,
    searchDatabase = "",
}: Props) {
    const count = filteredDatabase.length;
    const search = searchDatabase.trim();

    if (count === 0) return null;

    return (
        <p className="text-sm font-medium text-slate-700" aria-live="polite">
            {count} {count === 1 ? label : `${label}s`}
            {search && <span className="text-slate-500"> for “{search}”</span>}
        </p>
    );
}