import { useState } from "react";
import { Clock, Users, Leaf } from "lucide-react";
import { Course_type } from "../../../interfaces/course";

import Grid from "../../../components/ui_2nd/Grid";
import Searchbar from "../../../components/ui_2nd/Searchbar";
import SplitPanel from "../../../components/ui_2nd/SplitPanel";
import ResultCount from "../../../components/ui_2nd/ResultCount";
import DatabaseState from "../../../components/ui_2nd/DatabaseState";

interface Props {
    courses: Course_type[];
    renderAction: (course: Course_type) => React.ReactNode;
    spinner: boolean;
}

// #region --> config
    // card color is driven by free / paid (same pattern as the Payment page)
    const TYPE = {
        free: {
            label: "Free",
            band: "bg-emerald-700",
            tile: "bg-emerald-100 text-emerald-800",
        },
        paid: {
            label: "Paid",
            band: "bg-orange-600",
            tile: "bg-orange-100 text-orange-700",
        },
    } as const;
// #endregion


export default function Course({ courses, renderAction, spinner }: Props) {
    const [searchDatabase, setSearchDatabase] = useState("");

    // Search filter
    const filteredCourse = courses.filter((data) => {
        const search = searchDatabase.toLowerCase().trim();

        return (
            data.crs_title.toLowerCase().includes(search) ||
            data.crs_type.toLowerCase().includes(search) ||
            String(data.crs_duration).toLowerCase().includes(search) ||
            String(data.crs_price).toLowerCase().includes(search) ||
            data.crs_status.toLowerCase().includes(search) ||
            data.crs_code.toLowerCase().includes(search) ||
            data.crs_category.toLowerCase().includes(search)
        );
    });

    return (
        <div className="space-y-6">
            <SplitPanel
                content_1={
                    <Grid>
                        <Searchbar
                            value={searchDatabase}
                            onChange={(e: any) => setSearchDatabase(e.target.value)}
                            placeholder="Search by title, duration, price ...."
                        />
                    </Grid>
                }
                content_2={
                    <>
                        {/* Result count */}
                        {!spinner && (
                            <p className="px-5">
                                <ResultCount label="course" filteredDatabase={filteredCourse} searchDatabase={searchDatabase}/>
                            </p>
                        )}

                        {/* ESG Banner */}
                        <div className="mb-2 p-4 pb-0">
                            <section className="relative overflow-hidden flex items-center gap-4 rounded-xl bg-emerald-800 px-5 py-4 shadow-sm">
                                {/* Decorative leaf */}
                                <Leaf aria-hidden="true" className="pointer-events-none absolute -right-4 -bottom-6 h-32 w-32 -rotate-12 text-emerald-700/60" />

                                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white shadow">
                                    <Leaf className="h-6 w-6 text-emerald-700" />
                                </div>

                                <div className="relative min-w-0">
                                    <h2 className="text-lg font-bold text-white">
                                        ESG Learning for a Sustainable Future
                                    </h2>
                                    <p className="mt-1 max-w-2xl text-xs text-emerald-50 sm:text-sm">
                                        Build knowledge and drive impact across Environmental,
                                        Social, and Governance (ESG) topics.
                                    </p>
                                </div>
                            </section>
                        </div>

                        {/* Database state */}
                        <DatabaseState
                            spinner={spinner}
                            filteredDatabase={filteredCourse}
                            searchDatabase={searchDatabase}
                            label="courses"
                            description="Course appear here when you enrolled to one"
                            searchDescription="Try a different title, code, or category"
                        />

                        {/* Course Cards */}
                        <div className="grid grid-cols-1 gap-5 p-4 md:grid-cols-2 xl:grid-cols-3">
                            {filteredCourse.map((data) => {
                                const type = data.crs_isPaid == 0 ? TYPE.free : TYPE.paid;

                                return (
                                    <article
                                        key={data.id}
                                        className="flex flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                                    >
                                        {/* Free / Paid (top band) */}
                                        <div className={`px-5 py-2.5 text-center text-base font-bold tracking-wide text-white ${type.band}`}>
                                            {type.label}
                                        </div>

                                        <div className="flex flex-1 flex-col p-5">

                                            {/* Illustration + course */}
                                            <div className="flex items-center gap-4">
                                                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${type.tile}`}>
                                                    <Leaf size={28} strokeWidth={1.75} />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <h3 className="line-clamp-2 min-h-[3.1rem] text-lg font-bold leading-snug text-slate-900">
                                                        {data.crs_title}
                                                    </h3>

                                                    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                                                        <span className="rounded-md bg-indigo-100 px-2 py-0.5 font-semibold text-indigo-800">
                                                            {data.crs_code}
                                                        </span>
                                                        <span className="text-slate-700">
                                                            {data.crs_category}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Duration + Learners */}
                                            <div className="mt-5 grid grid-cols-2 gap-3">
                                                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                                                    <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                                        <Clock size={14} className="text-slate-500" />
                                                        Duration
                                                    </div>
                                                    <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">
                                                        {data.crs_duration}
                                                        <span className="ml-1 text-sm font-medium text-slate-600">mins</span>
                                                    </p>
                                                </div>

                                                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                                                    <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                                        <Users size={14} className="text-slate-500" />
                                                        Learners
                                                    </div>
                                                    <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">
                                                        {data.total_learner}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Action */}
                                            <div className="mt-auto pt-5">{renderAction(data)}</div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </>
                }
            />
        </div>
    );
}