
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
            console.log('data = ',data)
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
        const fetchData_course = useCallback(() => {

            // loading
            setSpinner(true)

            api.get(`/course`, {
              params: {
                usr_id: user?.id,

                extra: 'myself',
                switch: 'staff',
              }
            })
            .then((response) => {
                console.log('response  = ',response.data.data)
                setDatabase_course(response.data.data);
            })
            .catch((error) => {
                console.error('Error fetching:', error.response.data);
            })
            .finally(() => {
                setSpinner(false)
            })
        }, []);

        useEffect(() => {
            fetchData_course()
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

                    return (
                        <>
                            {/* Completion */}
                            <div className="mb-4">
                                <div className="mb-2 flex items-center justify-between text-sm">
                                    <span className="font-medium text-slate-700">
                                        {isCompleted ? "Course completed" : "Your progress"}
                                    </span>
                                    <span
                                        className={`text-base font-bold ${
                                            isCompleted ? "text-emerald-700" : "text-blue-900"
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
                                            isCompleted ? "bg-emerald-600" : "bg-blue-900"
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
                                        : isCompleted
                                            ? " cursor-pointer border-2 border-emerald-700 bg-white text-emerald-800 hover:bg-emerald-50 focus-visible:ring-emerald-600"
                                            : " cursor-pointer bg-blue-900 text-white hover:bg-blue-950 focus-visible:ring-blue-900"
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
