
import { useCallback, useEffect, useState } from "react";
import CourseList from "./Course";
import { Course_type } from "../../../interfaces/course";
import api from "../../../api/axios";
import { User_type } from "../../../interfaces/user";
import { useNavigate } from "react-router";
import PageHeader from "../../../components/ui_2nd/PageHeader";
import { CheckCircle } from "lucide-react";

export default function Course_My() {

    // #region 1) --> useState
        // spinner
        const [spinner, setSpinner] = useState(false)
        // navigate
        const navigate = useNavigate();
        // user
        const [user, ] = useState<User_type | null>(() => {
            return JSON.parse(localStorage.getItem('user') || 'null');
        });
    // #endregion


    // #region 3) --> method
        const handleOpen_detail = (data: any) => {
            navigate('/staff/courses/my/detail', {
                state: {
                    course: data
                }
            });
        }
    //#endregion 


    // #region 4) --> database

        // fetch course
        const [databaseCourse, setDatabase_course] = useState<Course_type[]>([])
        const fetchData_course = useCallback((signal?: AbortSignal) => {

            // loading
            setSpinner(true)

            api.get(`/course`, {
              params: {
                usr_id: user?.id,

                extra: 'myself',
                switch: 'staff',
              },
              signal: signal
            })
            .then((response) => {
                console.log('response  = ',response.data.data)
                setDatabase_course(response.data.data);
            })
            .catch((error) => {
                console.error('Error fetching:', error.response.data);
            })
            .finally(() => {
                if (!signal?.aborted) 
                    setSpinner(false);
            })
        }, []);

        useEffect(() => {
            const controller = new AbortController();
            fetchData_course(controller.signal)
           
            return () => controller.abort();
        }, [])
    //#endregion


    return (
        <>
            {/* Page header */}
            <PageHeader title="Course" description="View your enrolled courses and continue your learning journey."/>

            {/* Course */}
            <CourseList
                courses={databaseCourse}
                spinner={spinner}
                renderAction={(data) => {
                    const progress = Math.min(100, Math.max(0, Number(data.enrollment?.erl_progress) || 0));
                    const isCompleted = data.enrollment?.erl_status == "phase_3";
                    const isFree = data.crs_type == 'free';

                    return (
                        <>
                            {/* Completion */}
                            <div className="-mt-5 mb-4">
                                <div className="mb-2 flex items-center justify-between text-sm">
                                    <span className="font-medium text-slate-700">
                                        {isCompleted ? "Course completed" : "Your progress"}
                                    </span>
                                    <span
                                        className={`text-base font-bold ${
                                            isFree ? "text-emerald-700" : "text-orange-600"
                                        }`}
                                    >
                                        {progress}%
                                    </span>
                                </div>

                                {/* Progress bar */}
                                <div
                                    role="progressbar"
                                    aria-valuenow={progress}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-label="Course completion"
                                    className="h-3 w-full overflow-hidden rounded-full bg-slate-200"
                                >
                                    <div
                                        className={`h-3 rounded-full transition-all duration-500 ${
                                            isFree ? "bg-emerald-600" : "bg-orange-600"
                                        }`}
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>

                            {/* Button */}
                            <button
                                onClick={() => handleOpen_detail(data)}
                                disabled={data.enrollment?.erl_status === 'pending'}
                                className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-base font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                                    data.enrollment?.erl_status === 'pending'
                                        ? "bg-amber-100 text-amber-800"
                                        : isFree
                                            ? "cursor-pointer bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-600"
                                            : "cursor-pointer bg-orange-600 text-white hover:bg-orange-700 focus-visible:ring-orange-600"
                                }`}
                            >
                                {data.enrollment?.erl_status === 'pending' ? (
                                    "Pending Payment"
                                ) : isCompleted ? (
                                    <>
                                        <CheckCircle className="h-5 w-5" />
                                        Completed
                                    </>
                                ) : (
                                    "Continue Learning"
                                )}
                            </button>
                        </>
                    );
                }}
            />

        </>
    );
}
