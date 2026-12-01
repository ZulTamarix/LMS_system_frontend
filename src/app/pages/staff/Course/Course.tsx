import { useState } from "react";
import { Clock, Users, Leaf, SearchX } from "lucide-react";
import { Course_type } from "../../../interfaces/course";

import Grid from "../../../components/ui_2nd/Grid";
import Searchbar from "../../../components/ui_2nd/Searchbar";
import SplitPanel from "../../../components/ui_2nd/SplitPanel";

interface Props {
    courses: Course_type[];
    renderAction: (course: Course_type) => React.ReactNode;
    spinner: boolean;
}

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
                        {/* ESG Banner */}
                        <div className="p-4 pb-0">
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


                        {/* Result count */}
                        {!spinner && (
                            <p
                                className="px-5 pt-5 text-sm font-medium text-slate-700"
                                aria-live="polite"
                            >
                                {filteredCourse.length}{" "}
                                {filteredCourse.length === 1 ? "course" : "courses"}
                                {searchDatabase.trim() && (
                                    <span className="text-slate-500">
                                        {" "}for “{searchDatabase.trim()}”
                                    </span>
                                )}
                            </p>
                        )}

                        {/* Course Cards */}
                        <div className="grid grid-cols-1 gap-5 p-4 md:grid-cols-2 lg:grid-cols-3">
                            {spinner ? (
                                // Skeleton UI
                                Array.from({ length: 6 }).map((_, index) => (
                                    <div key={index} className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6">
                                        <div className="mb-5 flex items-start justify-between">
                                            <div className="h-6 w-16 rounded-full bg-slate-200" />
                                            <div className="h-6 w-20 rounded-full bg-slate-200" />
                                        </div>

                                        <div className="mb-5 flex items-start gap-4">
                                            <div className="h-14 w-14 shrink-0 rounded-xl bg-slate-200" />
                                            <div className="flex-1 space-y-3 pt-1">
                                                <div className="h-5 w-full rounded bg-slate-200" />
                                                <div className="h-5 w-3/4 rounded bg-slate-200" />
                                                <div className="flex gap-2">
                                                    <div className="h-5 w-16 rounded bg-slate-200" />
                                                    <div className="h-5 w-20 rounded bg-slate-200" />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mb-5 flex items-center gap-5">
                                            <div className="h-4 w-20 rounded bg-slate-200" />
                                            <div className="h-4 w-24 rounded bg-slate-200" />
                                        </div>

                                        <div className="h-11 w-full rounded-lg bg-slate-200" />
                                    </div>
                                ))
                            ) : filteredCourse.length === 0 ? (
                                // Empty state
                                <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
                                    <SearchX className="mb-3 h-10 w-10 text-slate-400" />
                                    <p className="text-base font-semibold text-slate-800">
                                        No courses found
                                    </p>
                                    <p className="mt-1 text-sm text-slate-600">
                                        Try a different title, code, or category.
                                    </p>
                                </div>
                            ) : (
                                // Actual Course Cards
                                filteredCourse.map((data) => {
                                    const isFree = data.crs_isPaid == 0;
                                    const isActive = data.crs_status === "active";

                                    return (
                                        <article
                                            key={data.id}
                                            className={`group flex flex-col rounded-2xl border border-slate-400 border-t-4 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg focus-within:ring-2 focus-within:ring-emerald-600 ${
                                                isFree ? "border-t-emerald-600" : "border-t-orange-500"
                                            }`}
                                        >
                                            {/* Free / Paid + Status */}
                                           
                                            <div className="mb-3 flex items-center justify-between">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-sm font-bold text-white ${
                                                        isFree ? "bg-emerald-700" : "bg-orange-600"
                                                    }`}
                                                >
                                                    {isFree ? "Free" : "Paid"}
                                                </span>

                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium capitalize ${
                                                        isActive
                                                            ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                                                            : "bg-slate-100 text-slate-700 ring-1 ring-slate-300"
                                                    }`}
                                                >
                                                    <span
                                                        className={`h-2 w-2 rounded-full ${
                                                            isActive ? "bg-emerald-600" : "bg-slate-400"
                                                        }`}
                                                    />
                                                    {data.crs_status}
                                                </span>
                                            </div>

                                            {/* Icon + Course Details */}
                                            <div className="mb-3 flex items-start gap-4">
                                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                                                    <Leaf className="h-7 w-7" />
                                                </div>

                                                <div className="min-w-0">
                                                    <h3 className="mb-2 text-lg font-bold leading-snug text-slate-900">
                                                        {data.crs_title}
                                                    </h3>

                                                    <div className="flex flex-wrap items-center gap-2 text-sm">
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
                                            <div className="mb-3 flex items-center gap-5 border-t border-slate-200 pt-4 text-sm text-slate-700">
                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-5 w-5 text-slate-500" />
                                                    <span className="font-medium">
                                                        {data.crs_duration} mins
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Users className="h-5 w-5 text-slate-500" />
                                                    <span className="font-medium">
                                                        {data.total_learner} learners
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Action */}
                                            <div className="mt-auto">{renderAction(data)}</div>
                                        </article>
                                    );
                                })
                            )}
                        </div>
                    </>
                }
            />
        </div>
    );
}