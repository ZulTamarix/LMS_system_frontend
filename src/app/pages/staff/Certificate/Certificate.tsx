import { useCallback, useEffect, useState } from "react";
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
import CardBase from "../../../components/ui_2nd/Card_base";
import CardInfo from "../../../components/ui_2nd/Card_info";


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


    // #region 3) --> method
        const handleOpen_detail = (data: Enrollment_type) => {
            navigate('/staff/certificates/detail', {
                state: {
                    enrollment: data,
                }
            });
        }
    // #endregion


    // #region 4) --> database

        const fetchData_certificate = useCallback((signal?: AbortSignal) => {

            // loading
            setSpinner(true)

            api.get(`/enrollment/${user?.id || 0}`, {
                params: {

                },
                signal: signal
            })
            .then((response) => {
                setDatabase_enrollment(response.data.data)
            })
            .catch((error) => {
                console.error('Error fetching:', error);
            })
            .finally(() => {
                if (!signal?.aborted) 
                    setSpinner(false);
            })
        }, [user?.id]);

        useEffect(() => {
            const controller = new AbortController();
            fetchData_certificate(controller.signal)
           
            return () => controller.abort();
        }, [fetchData_certificate]);
    //#endregion


    // #region 5) --> searchbar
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
                            <CardBase
                                columns={3}
                                items={filteredEnrollment.map((row) => ({
                                    id: row.id,
                                    header: "Certificate of Completion",
                                    headerColor: "bg-yellow-600",
                                    icon: <Award size={28} strokeWidth={1.75} />,
                                    iconColor: "bg-yellow-100 text-yellow-700",
                                    title: row.course?.crs_title,
                                    subtitle: row.course?.category?.cat_name,

                                    content: (
                                        <div className="mt-5 grid grid-cols-2 gap-3">
                                            <CardInfo
                                                icon={CalendarDays}
                                                label="Completed"
                                                data={formatDate(row.certificate?.crt_date_completed)}
                                            />

                                            <CardInfo
                                                icon={Hash}
                                                label="Certificate ID"
                                                data={row.certificate?.crt_no ?? "-"}
                                            />
                                        </div>
                                    ),

                                    action: (
                                        <button onClick={() => handleOpen_detail(row)} className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-yellow-600 px-4 py-2.5 text-base font-semibold text-white transition-colors hover:bg-yellow-700">
                                            View certificate
                                            <ChevronRight size={18} className="transition group-hover:translate-x-1" />
                                        </button>
                                    ),
                                }))}
                            />
                        )}

                    </Grid>
                }
            />
        </div>
    )

}