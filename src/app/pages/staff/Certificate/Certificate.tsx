import { useCallback, useEffect, useState } from "react";
import api from "../../../api/axios";
import { User_type } from "../../../interfaces/user";
import { useNavigate } from "react-router";
import Grid from "../../../components/ui_2nd/Grid";
import Searchbar from "../../../components/ui_2nd/Searchbar";
import SplitPanel from "../../../components/ui_2nd/SplitPanel";
import { Enrollment_type } from "../../../interfaces/enrollment";
import { Award, CalendarDays, ChevronRight, Hash, SearchX } from "lucide-react";
import PageHeader from "../../../components/ui_2nd/PageHeader";

export default function Certificate() {


    // #region 1) -> useState

    // searchbar
    const [searchDatabase, setSearchDatabase] = useState('')
    // spinner
    const [spinner, setSpinner] = useState(false)
    // navigate
    const navigate = useNavigate();
    // user
    const [user, ] = useState<User_type | null>(() => {
        return JSON.parse(localStorage.getItem('user') || 'null');
    });

    // #endregion


    // #region 3) -> method

        useEffect(() => {
            fetchData_enrollment()
        }, [])

        const handleOpen_detail = (data: Enrollment_type) => {
            navigate('/staff/certificates/detail', {
                state: {
                    enrollment: data,
                }
            });
        }

        const formatDate = (date?: string) => {
            if (!date) return "-";
            return new Date(date).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
            });
        }

    // #endregion


    // #region 4) --> database

        // fetch enrollment
        const [databaseEnrollment, setDatabase_enrollment] = useState<Enrollment_type[]>([])
        const fetchData_enrollment = useCallback(() => {

            // loading
            setSpinner(true)

            api.get(`/enrollment/${user?.id || 0}`)
            .then((response) => {
                setDatabase_enrollment(response.data.data);
            })
            .catch((error) => {
                console.error('Error fetching:', error);
            })
            .finally(() => {
                setSpinner(false)
            })
        }, []);

    //#endregion


    //#region 5) --> searchbar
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

        const totalCertificates = databaseEnrollment.filter((data) => !!data.certificate).length
    //#endregion


    return (
        <>
            {/* Page header */}
            <PageHeader title="Certificates" description="Select a certificate to view, download or share it."/>
            
            <SplitPanel
                content_1={
                <>
                    {/* Searchbar */}
                    <Grid>
                        <Searchbar value={searchDatabase} onChange={(e: any) => setSearchDatabase(e.target.value)} placeholder="Search by course, code or certificate ID...."/>
                    </Grid>
                </>
                }
                content_2={
                <>
                    <Grid>

                        {/* Loading skeleton */}
                        {spinner && (
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {[1, 2, 3].map((n) => (
                                    <div key={n} className="h-56 animate-pulse rounded-2xl border border-gray-200 bg-white" />
                                ))}
                            </div>
                        )}

                        {/* Empty state */}
                        {!spinner && filteredEnrollment.length === 0 && (
                            <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
                                <SearchX className="h-10 w-10 text-gray-400" />
                                <p className="mt-3 text-sm font-semibold text-slate-900">
                                    {searchDatabase ? "No certificates match your search" : "No certificates yet"}
                                </p>
                                <p className="mt-1 max-w-xs text-xs text-slate-500">
                                    {searchDatabase
                                        ? "Try a different course name or certificate ID."
                                        : "Complete a course to earn your first certificate."}
                                </p>
                            </div>
                        )}

                        {/* Certificate cards */}
                        {!spinner && filteredEnrollment.length > 0 && (
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {filteredEnrollment.map((row) => (
                                    <button
                                        key={row.id}
                                        onClick={() => handleOpen_detail(row)}
                                        className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-200 bg-white text-left shadow-sm transition hover:border-orange-400 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                                    >
                                        {/* Top band (mirrors the certificate header) */}
                                        <div className="flex items-center gap-4 bg-gradient-to-br from-blue-800 via-blue-900 to-slate-900 px-5 py-4 text-white">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/30">
                                                <Award className="h-6 w-6 text-orange-400" strokeWidth={1.75} />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-white">Certificate of Completion</p>
                                                {row.course?.crs_category && (
                                                    <p className="mt-0.5 truncate text-xs text-blue-100">{row.course.crs_category}</p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Body */}
                                        <div className="px-5 py-4">
                                            <h3 className="line-clamp-2 min-h-[3rem] text-base font-semibold leading-snug text-slate-900">
                                                {row.course?.crs_title}
                                            </h3>

                                            <div className="mt-4 grid grid-cols-2 gap-3">
                                                <div className="rounded-lg bg-gray-50 px-3 py-2">
                                                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                        <CalendarDays className="h-4 w-4" />
                                                        Completed
                                                    </div>
                                                    <p className="mt-1 text-sm font-semibold text-slate-900">{formatDate(row.certificate?.crt_date_completed)}</p>
                                                </div>
                                                <div className="rounded-lg bg-gray-50 px-3 py-2">
                                                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                        <Hash className="h-4 w-4" />
                                                        Certificate ID
                                                    </div>
                                                    <p className="mt-1 truncate text-sm font-bold text-slate-900">{row.certificate?.crt_no}</p>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-orange-400 px-4 py-2 text-sm font-medium text-orange-500 transition group-hover:bg-orange-50">
                                                View certificate
                                                <ChevronRight className="h-4 w-4 transition group-hover:translate-x-1" />
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}

                    </Grid>
                </>
                }
            />
        </>
    )

}