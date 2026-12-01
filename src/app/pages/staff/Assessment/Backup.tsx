import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../../../api/axios'; // adjust to your axios instance path
import { Assessment_type } from '../../../interfaces/assessment'; // adjust to your types path
import { BookOpen, ClipboardList, Clock, MessageCircleQuestion, Play, Star } from 'lucide-react';
import Grid from "../../../components/ui_2nd/Grid";
import { useNavigate } from 'react-router';

/* ---------- summary tile (top of page) ---------- */
const Summary = ({ icon, value, label } : { icon: React.ReactNode; value: number; label: string }) => (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-primary">
            {icon}
        </div>
        <div>
            <div className="text-2xl font-semibold leading-none text-slate-900">{value}</div>
            <div className="mt-1 text-xs text-slate-500">{label}</div>
        </div>
    </div>
);

/* ---------- stat block (inside each card) ---------- */
const Stat = ({ icon, value, unit, label, muted } : { icon: React.ReactNode; value: string | number; unit?: string; label: string; muted?: boolean }) => (
    <div className={`rounded-lg px-3 py-3 ${muted ? 'bg-slate-50' : 'bg-blue-50/60'}`}>
        <div className={`flex items-center gap-1.5 text-xs ${muted ? 'text-slate-400' : 'text-slate-500'}`}>
            <span className={muted ? 'text-slate-400' : 'text-primary'}>{icon}</span>
            {label}
        </div>
        <div className={`mt-2 text-2xl font-semibold leading-none tabular-nums ${muted ? 'text-slate-500' : 'text-slate-900'}`}>
            {value}
            {unit && <span className="ml-1 text-sm font-medium text-slate-500">{unit}</span>}
        </div>
    </div>
);

export default function Dashboard() {


    // #region 1) --> useState
        const navigate = useNavigate();

    // #endregion

    
    // #region 3) --> method
        // open assessment
        const handleOpen_assessment = (data: Assessment_type) => {
            navigate('/staff/assessment/question', {
                state: {
                    assessment: data,
                },
            });
        };
    
    //#endregion


    // #region 4) --> database

        //  fetch assessment
        const [databaseAssessment, setDatabase_assessment] = useState<Assessment_type[]>([]);
        const [loading, setLoading] = useState(true);

        const fetchData_assessment = useCallback(() => {
            setLoading(true);

            api.get(`/assessment`)
                .then((response) => {
                    setDatabase_assessment(response.data.data);
                })
                .catch((error) => {
                    console.error('Error fetching:', error);
                })
                .finally(() => {
                    setLoading(false);
                });
        }, []);

        useEffect(() => {
            fetchData_assessment();
        }, [fetchData_assessment]);

    //#endregion

    
    // #region 5) --> useMemo
        //  group assessments by their course (1 course can have many assessments)
        const groupedAssessment = useMemo(() => {
            const groups: Record<string, Assessment_type[]> = {};
            databaseAssessment.forEach((item) => {
                const title = item.course?.crs_title ?? 'Other';
                (groups[title] ??= []).push(item);
            });
            return Object.entries(groups);
        }, [databaseAssessment]);

        //  overall numbers for the summary row
        const summary = useMemo(() => ({
            courses: groupedAssessment.length,
            total: databaseAssessment.length,
            open: databaseAssessment.filter((a) => a.asm_status === 'active').length,
        }), [groupedAssessment, databaseAssessment]);

    // #endregion


    return (
        <Grid className='p-4'>
            {/* Page header */}
            <header className="mb-2">
                <h1 className="text-2xl font-semibold tracking-tight">Assessments</h1>
                <p className="mt-1 text-sm text-slate-500">
                    Pick an assessment to begin. The timer starts as soon as you open it.
                </p>
            </header>

            {/* Loading */}
            {loading && (
                <div className="space-y-8" aria-busy="true" aria-label="Loading assessments">
                    {[1, 2].map((i) => (
                        <div key={i} className="animate-pulse">
                            <div className="mb-4 h-5 w-56 rounded bg-slate-200" />
                            <div className="grid gap-4 md:grid-cols-2">
                                {[1, 2].map((j) => (
                                    <div key={j} className="h-52 rounded-xl border border-slate-200 bg-white" />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Empty */}
            {!loading && groupedAssessment.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                        <BookOpen size={20} />
                    </div>
                    <p className="font-medium">No assessments available</p>
                    <p className="mt-1 text-sm text-slate-500">
                        Assessments appear here when a course publishes one.
                    </p>
                </div>
            )}

            {/* Course groups */}
            {!loading && (
                <div className="space-y-8">
                    {groupedAssessment.map(([courseTitle, items]) => {
                        const openCount = items.filter((a) => a.asm_status === 'active').length;

                        return (
                            <section key={courseTitle} aria-labelledby={`course-${courseTitle}`}>
                                {/* Course heading */}
                                <div className="mb-3 flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
                                            <BookOpen size={18} />
                                        </div>
                                        <div className="min-w-0">
                                            <h2 id={`course-${courseTitle}`} className="truncate text-base font-semibold leading-tight">
                                                {courseTitle}
                                            </h2>
                                            <p className="text-xs text-slate-500">
                                                {items.length} {items.length === 1 ? 'assessment' : 'assessments'}, {openCount} open
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Assessment cards */}
                                <ul className="grid gap-4 md:grid-cols-2">
                                    {items.map((item) => {
                                        const isActive = item.asm_status === 'active';

                                        return (
                                            <li
                                                key={item.id}
                                                className={`flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition-shadow hover:shadow-md ${isActive ? 'border-slate-200' : 'border-slate-200 opacity-90'}`}
                                            >
                                                {/* status strip */}
                                                <div className={`h-1 ${isActive ? 'bg-primary' : 'bg-slate-200'}`} />

                                                <div className="flex flex-1 flex-col p-4">
                                                    <div className="flex items-start justify-between gap-3">
                                                        <h3 className="text-base font-semibold leading-snug text-slate-900">
                                                            {item.asm_title}
                                                        </h3>
                                                        <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                                            <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                                            {isActive ? 'Open' : 'Closed'}
                                                        </span>
                                                    </div>

                                                    <div className="mt-4 grid grid-cols-3 gap-2">
                                                        <Stat
                                                            muted={!isActive}
                                                            icon={<MessageCircleQuestion size={14} />}
                                                            value={Number(item.asm_question_total)}
                                                            label="Questions"
                                                        />
                                                        <Stat
                                                            muted={!isActive}
                                                            icon={<Clock size={14} />}
                                                            value={Number(item.asm_timeLimit)}
                                                            unit="min"
                                                            label="Time"
                                                        />
                                                        <Stat
                                                            muted={!isActive}
                                                            icon={<Star size={14} />}
                                                            value={Number(item.asm_score)}
                                                            label="Score"
                                                        />
                                                    </div>

                                                    <button
                                                        onClick={() => handleOpen_assessment(item)}
                                                        disabled={!isActive}
                                                        className="cursor-pointer mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:hover:brightness-100"
                                                    >
                                                        {isActive && <Play size={14} />}
                                                        {isActive ? 'Start assessment' : 'Not available'}
                                                    </button>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        );
                    })}
                </div>
            )}
        </Grid>
    );
}