import { Enrollment_type } from "./enrollment";
import { File_type } from "./file";
import { Material_type } from "./material";

export interface Course_type {
    id: number;
    crs_title: string;
    crs_code: string;
    crs_category: string;
    crs_description: string;
    crs_thumbnail: File | null;
    crs_type: string;
    crs_isPaid: number;
    crs_price: number | "";
    crs_duration: number | "",
    crs_status: 'active' | 'inactive';

    total_learner?: number;

    isEnrolled? : boolean;
    enrollment?: Enrollment_type;

    files?: File_type[];
}