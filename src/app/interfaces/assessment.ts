import { Course_type } from "./course";
import { Score_type } from "./score";
import { Question_type } from "./question";
import { Payment_type } from "./payment";

export interface Assessment_type {
    id: number;
    asm_crs_id: number;
    asm_title: string;
    asm_question_total: number;
    asm_question_required: number;
    asm_timeLimit: number;
    asm_price_retake: number;
    asm_status: 'active' | 'inactive';

    course?: Course_type,
    score?: Score_type,
    questions?: Question_type[]
    payment?: Payment_type
}