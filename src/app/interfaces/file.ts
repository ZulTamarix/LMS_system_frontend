import { Course_type } from "./course";
import { Material_type } from "./material";

export type File_type = {
    id: number;
    fil_crs_id: number;

    fil_file: File | null;
    fil_order: number;
    fil_title: string;
    fil_description: string;
    fil_type: 'video' | 'pdf';
    fil_size: number;
    fil_duration: number;
    fil_isRequired: number;
    fil_status: string;

    material?: Material_type;
    course?: Course_type;
};