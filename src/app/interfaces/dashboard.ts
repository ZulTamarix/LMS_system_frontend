export interface Dashboard_type {

    // a) staff
    staff: {
        count?: {
            count_total: number,
            count_completed: number,
            count_average_progress: number,
            count_certificate: number
        },
        stat?: {
            stat_completed: string,
            stat_pending: string,
            stat_notStarted: string,
            stat_notEnrolled: number
        },
        course?: {
            id: number,
            crs_title: string,
            erl_progress: string,
            erl_status: string
        },
        certificate?: {
            id: number,
            crs_title: string,
            crt_no: string,
            crt_date_completed: string
        }
        courseAll?: {
            id: number,
            crs_title: string,
            crs_category: string,
            created_at: string
        }
    }

    // b) admin
    admin: {
        count: {
            count_user: number,
            count_course: number,
            count_enrollment: number,
            count_revenue: number
        }
        chart_enrollment: {
            x_axis: string,
            y_axis: number
        }[]
        chart_revenue: {
            x_axis: string,
            y_axis: number
        }[]
        course: {
            id: number,
            title: string,
            total_learner: number,
        } []
    }
}