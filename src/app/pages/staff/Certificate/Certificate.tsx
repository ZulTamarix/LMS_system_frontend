import { useEffect, useState } from "react";
import { Award, CalendarDays, ChevronRight, Hash } from "lucide-react";
import { useNavigate } from "react-router";

import api from "../../../api/axios";
import { User_type } from "../../../interfaces/user";
import { Enrollment_type } from "../../../interfaces/enrollment";

import Grid from "../../../components/ui_2nd/Grid";
import Searchbar from "../../../components/ui_2nd/Searchbar";
import SplitPanel from "../../../components/ui_2nd/SplitPanel";
import PageHeader from "../../../components/ui_2nd/PageHeader";
import ResultCount from "../../../components/ui_2nd/ResultCount";
import DatabaseState from "../../../components/ui_2nd/DatabaseState";


// #region --> config
    const formatDate = (date?: string) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };
// #endregion


export default function Certificate() {

    // #region 1) --> useState
        const [searchDatabase, setSearchDatabase] = useState('')
        const [spinner, setSpinner] = useState(true)
        const [databaseEnrollment, setDatabase_enrollment] = useState<Enrollment_type[]>([])
        const navigate = useNavigate();
        const [user, ] = useState<User_type | null>(() => {
            return JSON.parse(localStorage.getItem('user') || 'null');
        });
    // #endregion


    // #region 2) --> method
        const handleOpen_detail = (data: Enrollment_type) => {
            navigate('/staff/certificates/detail', {
                state: {
                    enrollment: data,
                }
            });
        }
    // #endregion


    // #region 3) --> database
        useEffect(() => {
            setSpinner(true)

            api.get(`/enrollment/${user?.id || 0}`)
            .then((response) => setDatabase_enrollment(response.data.data))
            .catch((error) => console.error('Error fetching:', error))
            .finally(() => setSpinner(false))
        }, [user?.id]);
    //#endregion


    // #region 4) --> searchbar
        // only enrollments that already have a certificate
        const filteredEnrollment = databaseEnrollment
            .filter((data) => !!data.certificate)
            .filter((data) => {
                const search = searchDatabase.toLowerCase().trim()

                return (
                    data.course?.crs_title?.toLowerCase().includes(search) ||
                    data.course?.crs_code?.toLowerCase().includes(search) ||
                    data.certificate?.crt_no?.toLowerCase().includes(search)
                )
            })
    //#endregion


    return (
        <div className="space-y-6">

            {/* Page header */}
            <PageHeader title="Certificates" description="Select a certificate to view, download or share it."/>

            <SplitPanel
                content_1={
                    <Grid>
                        <Searchbar value={searchDatabase} onChange={(e: any) => setSearchDatabase(e.target.value)} placeholder="Search by course, code or certificate ID...."/>
                    </Grid>
                }
                content_2={
                    <Grid>

                        {/* Result count */}
                        {!spinner && (
                            <ResultCount label="certificate" filteredDatabase={filteredEnrollment} searchDatabase={searchDatabase}/>
                        )}

                        {/* Database state */}
                        <DatabaseState
                            spinner={spinner}
                            filteredDatabase={filteredEnrollment}
                            searchDatabase={searchDatabase}
                            label="certificates"
                            description="Complete a course to earn your first certificate"
                            searchDescription="Try a different course name or certificate ID"
                        />

                        {/* Certificate cards */}
                        {!spinner && filteredEnrollment.length > 0 && (
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                                {filteredEnrollment.map((row) => (
                                    <article key={row.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
                                        {/* Top band */}
                                        <div className="bg-amber-600 px-5 py-2.5 text-center text-base font-bold tracking-wide text-white">
                                            Certificate of Completion
                                        </div>

                                        <div className="flex flex-1 flex-col p-5">

                                            {/* Illustration + course */}
                                            <div className="flex items-center gap-4">
                                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-700">
                                                    <Award size={28} strokeWidth={1.75} />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <h3 className="line-clamp-2 text-lg font-bold leading-snug text-slate-900">
                                                        {row.course?.crs_title}
                                                    </h3>
                                                    {row.course?.crs_category && (
                                                        <p className="mt-1 truncate text-sm text-slate-700">{row.course.crs_category}</p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Completed + ID */}
                                            <div className="mt-5 grid grid-cols-2 gap-3">
                                                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                                                    <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                                        <CalendarDays size={14} className="text-slate-500" />
                                                        Completed
                                                    </div>
                                                    <p className="mt-1 truncate text-base font-bold tabular-nums text-slate-900">
                                                        {formatDate(row.certificate?.crt_date_completed)}
                                                    </p>
                                                </div>

                                                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                                                    <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                                        <Hash size={14} className="text-slate-500" />
                                                        Certificate ID
                                                    </div>
                                                    <p className="mt-1 truncate text-base font-bold tabular-nums text-slate-900">
                                                        {row.certificate?.crt_no}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Action */}
                                            <div className="mt-auto pt-5">
                                                <button onClick={() => handleOpen_detail(row)} className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-base font-semibold text-white transition-colors hover:bg-amber-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2">
                                                    View certificate
                                                    <ChevronRight size={18} className="transition group-hover:translate-x-1" />
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}

                    </Grid>
                }
            />
        </div>
    )

}