
import { useCallback, useEffect, useState } from "react";
import CourseList from "./Course";
import { Course_type } from "../../../interfaces/course";
import api from "../../../api/axios";
import { User_type } from "../../../interfaces/user";
import { useNavigate } from "react-router";
import PageHeader from "../../../components/ui_2nd/PageHeader";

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
                renderAction={(data) => (
                    <>  
                        {/* Completion */}
                        <div className="mb-4">
                            {/* Label */}
                            <div className="flex items-center justify-between text-sm mb-1.5">
                                <span className="text-gray-600">Completion</span>
                                <span className="font-semibold text-gray-900">{data.enrollment?.erl_progress}%</span>
                            </div>
                            {/* Progress bar */}
                            <div className="w-full bg-gray-200 rounded-full h-1.5">
                                <div className="bg-[#1e3a8a] h-1.5 rounded-full transition-all" style={{ width: `${data.enrollment?.erl_progress}%` }}/>
                            </div>
                        </div> 
                        {/* Button */}
                        <button onClick={() => handleOpen_detail(data)} className="w-full px-4 py-2 rounded-lg bg-blue-900 hover:bg-blue-950 text-white text-sm font-semibold transition-colors cursor-pointer">
                            {data.enrollment?.erl_status == 'phase_3' ? 'Completed' : 'Continue Learning'}
                        </button>
                    </>
                )}
            />
        </>
    );
}
