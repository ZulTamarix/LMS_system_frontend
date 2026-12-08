import { useState } from "react";
import { Clock, Users, Leaf } from "lucide-react";
import { Course_type } from "../../../interfaces/course";

import Grid from "../../../components/ui_2nd/Grid";
import Searchbar from "../../../components/ui_2nd/Searchbar";
import SplitPanel from "../../../components/ui_2nd/SplitPanel";
import ResultCount from "../../../components/ui_2nd/ResultCount";
import DatabaseState from "../../../components/ui_2nd/DatabaseState";
import CardBase from "../../../components/ui_2nd/Card_base";
import CardInfo from "../../../components/ui_2nd/Card_info";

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
            iconColor: "bg-emerald-100 text-emerald-700",
            labelColor: "bg-emerald-100 text-emerald-800"
        },
        paid: {
            label: "Paid",
            band: "bg-orange-600",
            tile: "bg-orange-100 text-orange-700",
            iconColor: "bg-orange-100 text-orange-700",
            labelColor: "bg-orange-100 text-orange-800"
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
            data.category?.cat_name.toLowerCase().includes(search)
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
                    <div className="p-4">
                        {/* Result count */}
                        {!spinner && (
                            <ResultCount label="course" filteredDatabase={filteredCourse} searchDatabase={searchDatabase}/>
                        )}

                        {/* ESG Banner */}
                        <div className="pb-5 pt-5">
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
                        {!spinner && filteredCourse.length > 0 && (
                            <CardBase
                                columns={3}
                                items={filteredCourse.map((row) => {
                                    const type = row.crs_type == 'free' ? TYPE.free : TYPE.paid;

                                    return {
                                        id: row.id,
                                        header: type.label,
                                        headerColor: type.band,
                                        icon: <Leaf size={28} strokeWidth={1.75} />,
                                        iconColor: type.iconColor,
                                        title: row.crs_title,
                                        subtitle: row.category?.cat_name,
                                        subtitleLabel: row.crs_code,
                                        subtitleLabel_color: type.labelColor,

                                        content: (
                                            <div className="mt-5 grid grid-cols-2 gap-3">
                                                
                                                <CardInfo
                                                    icon={Clock}
                                                    label="Duration"
                                                    data={row.crs_duration}
                                                />

                                                <CardInfo
                                                    icon={Users}
                                                    label="Learners"
                                                    data={row.total_learner ?? "-"}
                                                    
                                                />
                                            </div>
                                        ),

                                        action: (
                                            <div className="mt-auto pt-5">{renderAction(row)}</div>

                                        ),
                                    }

                                })}
                            />
                        )}
                        
                    </div>
                }
            />
        </div>
    );
}