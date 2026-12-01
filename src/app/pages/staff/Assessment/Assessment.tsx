import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../../../api/axios'; // adjust to your axios instance path
import { Assessment_type } from '../../../interfaces/assessment'; // adjust to your types path
import { BookOpen, CheckCircle2, Clock, Layers, Lock, MessageCircleQuestion, RotateCcw, SearchX, Star } from 'lucide-react';
import Grid from "../../../components/ui_2nd/Grid";
import { useNavigate } from 'react-router';
import SplitPanel from '../../../components/ui_2nd/SplitPanel';
import Searchbar from '../../../components/ui_2nd/Searchbar';
import { User_type } from '../../../interfaces/user';
import PageHeader from '../../../components/ui_2nd/PageHeader';

// #region --> Stat
    /* ---------- stat tile (inside each assessment card) ---------- */
    const Stat = ({ icon, value, unit, label, muted }: {
        icon: React.ReactNode;
        value: string | number;
        unit?: string;
        label: string;
        muted?: boolean;
    }) => (
        <div className={`rounded-lg border px-3 py-2.5 ${muted ? 'border-slate-200 bg-slate-50' : 'border-blue-100 bg-blue-50/70'}`}>
            <div className={`flex items-center gap-1.5 text-xs font-medium ${muted ? 'text-slate-500' : 'text-slate-700'}`}>
                <span className={muted ? 'text-slate-400' : 'text-primary'}>{icon}</span>
                {label}
            </div>
            <div className={`mt-2 flex items-baseline gap-1 ${muted ? 'text-slate-600' : 'text-slate-900'}`}>
                <span className="text-2xl font-bold leading-none tabular-nums">
                    {Number.isNaN(value) ? '–' : value}
                </span>
                {unit && <span className="text-xs font-medium text-slate-500">{unit}</span>}
            </div>
        </div>
    );
// #endregion


export default function Dashboard() {


    // #region 1) --> useState
        // searchbar
        const [searchDatabase, setSearchDatabase] = useState('')
        // navigate
        const navigate = useNavigate();
        // user
        const [user, ] = useState<User_type | null>(() => {
            return JSON.parse(localStorage.getItem('user') || 'null');
        });

    // #endregion


    // #region 3) --> method
        // open assessment
        const handleOpen_assessment = (data: Assessment_type) => {
            navigate('/staff/assessments/question', {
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

            api.get(`/assessment`, {
                params: {
                    usr_id: user?.id,
                    switch: 'staff'
                }
            })
            .then((response) => {
                setDatabase_assessment(response.data.data);
            })
            .catch((error) => {
                console.error('Error fetching:', error);
            })
            .finally(() => {
                setLoading(false);
            });
        }, [user?.id]);

        useEffect(() => {
            fetchData_assessment();
        }, [fetchData_assessment]);

    //#endregion


    // #region 5) --> searchbar
        const filteredAssessment = useMemo(() => {
            const search = searchDatabase.toLowerCase().trim();

            return databaseAssessment.filter((data) => (
                data.asm_title?.toLowerCase().includes(search) ||
                data.course?.crs_title?.toLowerCase().includes(search) ||
                String(data.asm_score).includes(search) ||
                String(data.asm_timeLimit).includes(search) ||
                String(data.asm_question_total).includes(search) ||
                data.asm_status?.toLowerCase().includes(search)
            ));
        }, [databaseAssessment, searchDatabase]);

    //#endregion


    // #region 6) --> useMemo
        //  group assessments by their course (1 course can have many assessments)
        const groupedAssessment = useMemo(() => {
            const groups: Record<string, Assessment_type[]> = {};
            filteredAssessment.forEach((item) => {
                const title = item.course?.crs_title ?? 'Other';
                (groups[title] ??= []).push(item);
            });
            return Object.entries(groups);
        }, [filteredAssessment]);

    // #endregion


    return (
        <>

            {/* Page header */}
            <PageHeader title="Assessments" description="Pick an assessment to begin. The timer starts as soon as you open it."/>

            <SplitPanel
                content_1={
                <>
                    {/* Searchbar */}
                    <Grid>
                        <Searchbar value={searchDatabase} onChange={(e: any) => setSearchDatabase(e.target.value)} placeholder="Search by title, course, status, ...."/>
                    </Grid>
                </>
                }
                content_2={
                <>
                    <Grid className='p-4'>

                        {/* Loading */}
                        {loading && (
                            <div className="space-y-8" aria-busy="true" aria-label="Loading assessments">
                                {[1, 2].map((i) => (
                                    <div key={i} className="animate-pulse">
                                        <div className="mb-4 flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-lg bg-slate-200" />
                                            <div className="h-6 w-56 rounded bg-slate-200" />
                                        </div>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            {[1, 2].map((j) => (
                                                <div key={j} className="h-72 rounded-xl border border-slate-200 bg-slate-50" />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Empty */}
                        {!loading && groupedAssessment.length === 0 && (
                            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                                    {searchDatabase ? <SearchX size={24} /> : <BookOpen size={24} />}
                                </div>
                                <p className="font-semibold text-slate-900">
                                    {searchDatabase ? 'No matching assessments' : 'No assessments available'}
                                </p>
                                <p className="mt-1 text-sm text-slate-600">
                                    {searchDatabase
                                        ? 'Try a different title, course or status.'
                                        : 'Assessments appear here when a course publishes one.'}
                                </p>
                            </div>
                        )}

                        {/* Course groups */}
                        {!loading && (
                            <div className="space-y-8">
                                {groupedAssessment.map(([courseTitle, items], index) => {
                                    const openCount = items.filter((i) => i.asm_status === 'active').length;

                                    return (
                                        <section key={courseTitle} aria-labelledby={`course-${index}`}>

                                            {/* Course heading */}
                                            <div className="mb-3 flex items-center gap-3 border-b border-slate-400 pb-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
                                                    <BookOpen size={20} />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <h2 id={`course-${index}`} className="truncate text-base font-semibold text-slate-900 sm:text-lg">
                                                        {courseTitle}
                                                    </h2>
                                                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-700">
                                                            <Layers size={12} className="text-slate-500" />
                                                            <span className="font-bold text-slate-900 tabular-nums">{items.length}</span>
                                                            {items.length === 1 ? 'assessment' : 'assessments'}
                                                        </span>

                                                        <span
                                                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs ${
                                                                openCount > 0
                                                                    ? 'bg-emerald-50 text-emerald-800'
                                                                    : 'bg-slate-100 text-slate-600'
                                                            }`}
                                                        >
                                                            <span
                                                                className={`h-1.5 w-1.5 rounded-full ${
                                                                    openCount > 0 ? 'bg-emerald-600' : 'bg-slate-400'
                                                                }`}
                                                            />
                                                            <span className="font-bold tabular-nums">{openCount}</span>
                                                            open
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Assessment cards */}
                                            <ul className="grid gap-4 sm:grid-cols-2">
                                                {items.map((item) => {
                                                    const isActive = item.asm_status === 'active';
                                                    const attempt = Number(item.score?.scr_attempt);
                                                    const isPassed = item.score?.scr_status === 'passed';
                                                    const noQuestions = item.questions?.length == 0;
                                                    const canStart = isActive && !isPassed && attempt !== 0 && !noQuestions;

                                                    return (
                                                        <li
                                                            key={item.id}
                                                            className={`flex flex-col rounded-xl border border-t-[3px] bg-white p-4 shadow-sm transition-shadow ${
                                                                isPassed
                                                                    ? 'border-slate-300 border-t-emerald-600'
                                                                    : isActive
                                                                        ? 'border-slate-300 border-t-blue-700 hover:shadow-md'
                                                                        : 'border-slate-300 border-t-slate-300 bg-slate-50'
                                                            }`}
                                                        >
                                                            {/* Title + status */}
                                                            <div className="flex items-start justify-between gap-3">
                                                                <h3 className={`text-base font-semibold leading-snug ${isActive ? 'text-slate-900' : 'text-slate-600'}`}>
                                                                    {item.asm_title}
                                                                </h3>
                                                                {isPassed ? (
                                                                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-300">
                                                                        <CheckCircle2 size={13} />
                                                                        Passed
                                                                    </span>
                                                                ) : isActive ? (
                                                                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                                                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                                                                        Open
                                                                    </span>
                                                                ) : (
                                                                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                                                                        <Lock size={11} />
                                                                        Closed
                                                                    </span>
                                                                )}
                                                            </div>

                                                            {/* Stats */}
                                                            <div className="mt-4 grid grid-cols-3 gap-2.5">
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
                                                                    icon={<RotateCcw size={14} />}
                                                                    value={attempt}
                                                                    label="Attempt"
                                                                />
                                                                {/* <Stat
                                                                    muted={!isActive}
                                                                    icon={<Star size={14} />}
                                                                    value={Number(item.asm_score)}
                                                                    unit="pts"
                                                                    label="Score"
                                                                /> */}
                                                            </div>

                                                            {/* Action */}
                                                            <div className="mt-auto pt-4">
                                                                <button
                                                                    onClick={() => handleOpen_assessment(item)}
                                                                    disabled={!canStart}
                                                                    className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                                                                        canStart
                                                                            ? 'cursor-pointer bg-primary text-white hover:opacity-90'
                                                                            : isPassed
                                                                                ? 'cursor-not-allowed border border-emerald-600 bg-emerald-50 text-emerald-800'
                                                                                : 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-500'
                                                                    }`}
                                                                >
                                                                    {isPassed && <CheckCircle2 size={16} />}
                                                                    {attempt === 0   ? 'Already attempted'
                                                                    : isPassed       ? 'Already passed'
                                                                    : isActive       ? 'Start assessment'
                                                                    :                  'Not available'}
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
                </>
                }
            />
        </>
    );
}