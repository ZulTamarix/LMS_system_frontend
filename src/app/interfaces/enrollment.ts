import { Course_type } from "./course";
import { User_type } from "./user";
import { Certificate_type } from "./certificate";
import { Payment_type } from "./payment";

export interface Enrollment_type {
    id: number;
    erl_usr_id: number,
    erl_crs_id: number,
    erl_progress: number,
    erl_status: string,

    certificate?: Certificate_type;
    course?: Course_type;
    user?: User_type;
    payments?: Payment_type[];
}