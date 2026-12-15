import { Enrollment_type } from "./enrollment";
import { File_type } from "./file";
import { Category_type } from "./category";

export interface Course_type {
    id: number;
    crs_title: string;
    crs_code: string;
    crs_cat_id: number;
    crs_description: string;
    crs_thumbnail: File | null;
    crs_type: 'paid' | 'free';
    crs_price: number | "";
    crs_duration: number | "",
    crs_status: 'active' | 'inactive';
    crs_isAssessment: number,
    crs_isPublish: number,

    total_learner?: number;

    isEnrolled? : boolean;
    enrollment?: Enrollment_type;

    files?: File_type[];
    category?: Category_type
}