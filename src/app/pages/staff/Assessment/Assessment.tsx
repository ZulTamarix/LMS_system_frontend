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

// #region --> Stat + Summary
    /* ---------- stat tile (inside each assessment card) ---------- */
    const Stat = ({ icon, value, unit, label, muted }: {
        icon: React.ReactNode;
        value: string | number;
        unit?: string;
        label: string;
        muted?: boolean;
    }) => (
        <div className={`rounded-lg border px-3 py-3 ${muted ? 'border-slate-200 bg-slate-50' : 'border-blue-100 bg-blue-50/60'}`}>
            <div className={`flex items-center gap-1.5 text-xs font-medium ${muted ? 'text-slate-400' : 'text-slate-600'}`}>
                <span className={muted ? 'text-slate-400' : 'text-primary'}>{icon}</span>
                {label}
            </div>
            <div className={`mt-2 flex items-baseline gap-1 ${muted ? 'text-slate-500' : 'text-slate-900'}`}>
                <span className="text-2xl font-bold leading-none tabular-nums">{value}</span>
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

            console.log('data = ',data)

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
                // console.log('response = ',response.data.data)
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

        // numbers for the summary row (based on all data, not the search result)
        const summary = useMemo(() => ({
            total: databaseAssessment.length,
            open: databaseAssessment.filter((a) => a.asm_status === 'active').length,
            courses: new Set(databaseAssessment.map((a) => a.course?.crs_title ?? 'Other')).size,
        }), [databaseAssessment]);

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
                                        <div className="mb-4 h-5 w-56 rounded bg-slate-200" />
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            {[1, 2].map((j) => (
                                                <div key={j} className="h-52 rounded-xl border border-slate-200 bg-slate-50" />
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
                                    {searchDatabase ? <SearchX size={22} /> : <BookOpen size={22} />}
                                </div>
                                <p className="font-medium text-slate-900">
                                    {searchDatabase ? 'No matching assessments' : 'No assessments available'}
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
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
                                            <div className="mb-3 flex items-center gap-2.5 border-b border-slate-300 pb-3">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
                                                    <BookOpen size={18} />
                                                </div>
                                                <div className="min-w-0">
                                                    {/* Title */}
                                                    <h2 id={`course-${index}`} className="truncate text-base font-semibold text-slate-900">
                                                        {courseTitle}
                                                    </h2>
                                                    {/* Status */}
                                                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                                                            <Layers size={12} className="text-slate-400" />
                                                            <span className="font-semibold text-slate-900 tabular-nums">{items.length}</span>
                                                            {items.length === 1 ? 'assessment' : 'assessments'}
                                                        </span>

                                                        <span
                                                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${
                                                                openCount > 0
                                                                    ? 'bg-emerald-50 text-emerald-700'
                                                                    : 'bg-slate-100 text-slate-500'
                                                            }`}
                                                        >
                                                            <span
                                                                className={`h-1.5 w-1.5 rounded-full ${
                                                                    openCount > 0 ? 'bg-emerald-500' : 'bg-slate-400'
                                                                }`}
                                                            />
                                                            <span className="font-semibold tabular-nums">{openCount}</span>
                                                            open
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Assessment cards */}
                                            <ul className="grid gap-4 sm:grid-cols-2">
                                                {items.map((item) => {
                                                    const isActive = item.asm_status === 'active';

                                                    return (
                                                        <li key={item.id} className={`flex flex-col rounded-xl border bg-white p-4 shadow-sm transition-shadow border-slate-400`}>
                                                            {/* Title + status */}
                                                            <div className="flex items-start justify-between gap-3">
                                                                <h3 className={`text-base font-semibold leading-snug ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>
                                                                    {item.asm_title}
                                                                </h3>
                                                                {isActive ? (
                                                                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                                                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                                        Open
                                                                    </span>
                                                                ) : (
                                                                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                                                                        <Lock size={11} />
                                                                        Closed
                                                                    </span>
                                                                )}
                                                            </div>

                                                            {/* Stats */}
                                                            <div className="mt-4 grid grid-cols-4 gap-2">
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
                                                                    value={Number(item.score?.scr_attempt)}
                                                                    label="Attempt"
                                                                />
                                                                <Stat
                                                                    muted={!isActive}
                                                                    icon={<Star size={14} />}
                                                                    value={Number(item.asm_score)}
                                                                    unit="pts"
                                                                    label="Score"
                                                                />
                                                            </div>

                                                            {/* Action */}
                                                            <div className="mt-auto pt-4">
                                                                <button onClick={() => handleOpen_assessment(item)} 
                                                                        className="inline-flex w-full cursor-pointer items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:hover:opacity-100"
                                                                        disabled={
                                                                            !isActive || 
                                                                            item.score?.scr_status === 'passed' || 
                                                                            Number(item.score?.scr_attempt) === 0 || 
                                                                            item.questions?.length == 0
                                                                        } 
                                                                >
                                                                    {
                                                                        Number(item.score?.scr_attempt) === 0   ? 'Already attempted'
                                                                                                    : item.score?.scr_status === 'passed'  ? 'Already passed'
                                                                                                    : isActive  ? 'Start assessment'
                                                                                                    : 'Not available'
                                                                    }
                                                                    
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