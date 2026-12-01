
import { useState } from "react";
import { Clock, Users, Leaf, Gift } from "lucide-react";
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
                        <div className="p-3">
                            <section className="flex items-center justify-between gap-4 rounded-xl border border-emerald-400 bg-gradient-to-r from-emerald-50 via-white to-emerald-50 px-5 py-4 sm:px-6">

                                <div className="flex items-center gap-4">
                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl">
                                        <Leaf className="h-12 w-12 text-emerald-600" />
                                    </div>

                                    <div>
                                        <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
                                            ESG Learning for a Sustainable Future
                                        </h2>
                                        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                                            Build knowledge and drive impact across Environmental,
                                            Social, and Governance (ESG) topics.
                                        </p>
                                    </div>
                                </div>

                                <div className="hidden shrink-0 items-end gap-3 text-emerald-600 md:flex">
                                    {/* Keep your existing decorative SVG icons here */}
                                </div>

                            </section>
                        </div>

                        {/* Course Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">

                            {spinner ? (
                                // Skeleton UI
                                Array.from({ length: 6 }).map((_, index) => (
                                    <div key={index} className="bg-white border border-gray-200 rounded-xl p-5 animate-pulse">
                                        {/* Free / Paid + Status */}
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="h-5 w-14 bg-gray-200 rounded" />
                                            <div className="h-5 w-16 bg-gray-200 rounded" />
                                        </div>

                                        {/* Icon + Course Details */}
                                        <div className="flex items-start gap-4 mb-4">
                                            <div className="shrink-0 w-16 h-16 rounded-full bg-gray-200" />

                                            <div className="flex-1 space-y-3 pt-1">
                                                <div className="h-4 w-full bg-gray-200 rounded" />
                                                <div className="h-4 w-3/4 bg-gray-200 rounded" />

                                                <div className="flex gap-2">
                                                    <div className="h-5 w-16 bg-gray-200 rounded" />
                                                    <div className="h-5 w-20 bg-gray-200 rounded" />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Duration + Learners */}
                                        <div className="flex items-center gap-4 mb-3">
                                            <div className="h-4 w-20 bg-gray-200 rounded" />
                                            <div className="h-4 w-24 bg-gray-200 rounded" />
                                        </div>

                                        {/* Action */}
                                        <div className="mt-5 space-y-2">
                                            <div className="h-10 w-full bg-gray-200 rounded-lg" />
                                        </div>
                                    </div>
                                ))

                            ) : (

                                // Actual Course Cards
                                filteredCourse.map((data) => {

                                    const style = {
                                        icon: <Leaf className="w-6 h-6" />,
                                        bg: "bg-green-100",
                                        color: "text-green-700"
                                    };

                                    return (
                                        <div key={data.id} className="bg-white border border-gray-400 rounded-xl p-5 hover:shadow-md transition-shadow flex flex-col">

                                            {/* Free / Paid + Status */}
                                            <div className="flex items-start justify-between mb-4">
                                                <span className={`text-xs font-semibold px-2.5 py-1 rounded text-white ${
                                                    data.crs_isPaid == 0 ? "bg-green-700" : "bg-orange-500"
                                                }`}>
                                                    {data.crs_isPaid == 0 ? "FREE" : "PAID"}
                                                </span>

                                                <span className={`text-xs px-2.5 py-1 rounded capitalize ${
                                                    data.crs_status === "active"
                                                        ? "bg-green-50 text-green-700"
                                                        : "bg-gray-100 text-gray-600"
                                                }`}>
                                                    {data.crs_status}
                                                </span>
                                            </div>

                                            {/* Icon + Course Details */}
                                            <div className="flex items-start gap-4 mb-4">
                                                <div className={`shrink-0 w-16 h-16 rounded-full flex items-center justify-center ${style.bg} ${style.color}`}>
                                                    {style.icon}
                                                </div>

                                                <div className="min-w-0">
                                                    <h3 className="font-semibold text-gray-900 leading-snug mb-2">
                                                        {data.crs_title}
                                                    </h3>

                                                    <div className="flex flex-wrap items-center gap-2 text-xs">
                                                        <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-medium">
                                                            {data.crs_code}
                                                        </span>

                                                        <span className="text-gray-500">
                                                            {data.crs_category}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Duration + Learners */}
                                            <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                                                <div className="flex items-center gap-1.5">
                                                    <Clock className="w-4 h-4" />
                                                    <span>{data.crs_duration} mins</span>
                                                </div>

                                                <div className="flex items-center gap-1.5">
                                                    <Users className="w-4 h-4" />
                                                    <span>{data.total_learner} learners</span>
                                                </div>
                                            </div>

                                            {/* Action */}
                                            <div className="mt-auto">
                                                {renderAction(data)}
                                            </div>

                                        </div>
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
