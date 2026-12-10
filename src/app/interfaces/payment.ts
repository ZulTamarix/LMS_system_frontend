import { Assessment_type } from "./assessment";
import { Enrollment_type } from "./enrollment";

export interface Payment_type {
    id: number;
    pym_erl_id: number;
    pym_asm_id: number;
    pym_price: number;
    pym_status: 'pending' | 'paid' | 'cancelled';
    pym_reason: 'Course enrollment' | 'Assessment retake';
    pym_payment_method: string;
    pym_payment_no: string;
    pym_payment_date: string;
    pym_payment_time: string;

    assessment?: Assessment_type;
    enrollment?: Enrollment_type
}