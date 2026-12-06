import { LucideIcon } from "lucide-react";

export interface Report_type {
    id: number;
    title: string;
    description: string;
    type: 'enrollment' | 'revenue' | 'course' | 'assessment' | 'certificate' | 'payment'
    icon: LucideIcon
}