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
import DatabaseState from '../../../components/ui_2nd/DatabaseState';
import CardBase from '../../../components/ui_2nd/Card_base';
import CardInfo from '../../../components/ui_2nd/Card_info';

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
        // spinner
        const [spinner, setSpinner] = useState(false)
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
        const fetchData_assessment = useCallback((signal?: AbortSignal) => {
            
            // loading
            setSpinner(true)

            api.get(`/assessment`, {
                params: {
                    usr_id: user?.id,
                    switch: 'staff'
                },
                signal: signal
            })
            .then((response) => {
                // console.log('data = ',response.data.data)
                setDatabase_assessment(response.data.data);
            })
            .catch((error) => {
                console.error('Error fetching:', error);
            })
            .finally(() => {
                if (!signal?.aborted) 
                    setSpinner(false);
            });
        }, [user?.id]);

        useEffect(() => {
            const controller = new AbortController();
            fetchData_assessment(controller.signal)
            
            return () => controller.abort();
        }, [fetchData_assessment]);

    //#endregion


    // #region 5) --> searchbar
        const filteredAssessment = useMemo(() => {
            const search = searchDatabase.toLowerCase().trim();

            return databaseAssessment.filter((data) => (
                data.asm_title?.toLowerCase().includes(search) ||
                data.course?.crs_title?.toLowerCase().includes(search) ||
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
                        
                        {/* Database state */}
                        <DatabaseState
                            spinner={spinner}
                            filteredDatabase={filteredAssessment}
                            searchDatabase={searchDatabase}
                            label="assessments"
                            description="Assessments appear here when a course publishes one"
                            searchDescription="Try a different title, course or status"
                        />

                        {/* Assessment groups */}
                        {!spinner && filteredAssessment.length > 0 && (
                            <CardBase
                                columns={2}
                                items={filteredAssessment.map((row) => {

                                    const isActive = row.asm_status === 'active';
                                    const attempt = Number(row.score?.scr_attempt);
                                    const isPassed = row.score?.scr_status === 'passed';
                                    const noQuestions = row.questions?.length == 0;
                                    const canStart = isActive && !isPassed && attempt !== 0 && !noQuestions;

                                    return {
                                        id: row.id,
                                        header: row.course?.crs_title,
                                        headerColor: canStart? 'bg-blue-800' : isPassed? 'bg-emerald-600' : attempt==0? 'bg-rose-500' : 'bg-slate-500',
                                        icon: <BookOpen size={28} strokeWidth={1.75} />,
                                        iconColor: canStart? 'bg-blue-100 text-blue-700' : isPassed? 'bg-emerald-100 text-emerald-700' : attempt==0? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700',

                                        title: row.asm_title,
                                        subtitleLabel: row.score?.scr_status,
                                        // subtitleLabel_color: 'bg-indigo-100 text-indigo-800',
                                        subtitleLabel_color: canStart? 'bg-blue-100 text-blue-700' : isPassed? 'bg-emerald-100 text-emerald-700' : attempt==0? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700',


                                        content: (
                                            <div className="mt-5 grid grid-cols-3 gap-3">
                                                
                                                <CardInfo
                                                    icon={Clock}
                                                    label="Questions"
                                                    data={row.asm_question_total}
                                                />
                                                <CardInfo
                                                    icon={Clock}
                                                    label="Time"
                                                    data={row.asm_timeLimit}
                                                    
                                                />
                                                <CardInfo
                                                    icon={RotateCcw}
                                                    label="Attempt"
                                                    data={row.score?.scr_attempt || 0}
                                                    
                                                />

                                            </div>
                                        ),

                                        action: (
                                            <>
                                                <div className="mt-auto pt-4">
                                                    <button
                                                        onClick={() => handleOpen_assessment(row)}
                                                        disabled={row.payment?.pym_status === 'pending' || isPassed}
                                                        className={` text-white inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                                                                canStart
                                                                    ? 'cursor-pointer bg-blue-800 hover:opacity-90'
                                                                    : isPassed
                                                                        ? 'cursor-not-allowed bg-emerald-600'
                                                                        : attempt === 0
                                                                            ? row.payment?.pym_status === 'pending' 
                                                                                ? 'cursor-not-allowed bg-rose-500'
                                                                                : 'cursor-pointer bg-rose-500'
                                                                                    : 'cursor-not-allowed bg-slate-500'
                                                                    
                                                                    
                                                        }`}
                                                    >
                                                        {isPassed && <CheckCircle2 size={16} />}
                                                        {/* {(attempt === 0 && row.payment?.pym_status == 'pending')   ? 'Failed'
                                                        : isPassed       ? 'Already passed'
                                                        : isActive       ? 'Start assessment'
                                                        :                  'Not available'} */}
                                                        {isPassed
                                                            ? 'Already passed'
                                                            : attempt === 0
                                                                ? row.payment?.pym_status === 'pending'
                                                                    ? 'Pending payment'
                                                                    : 'Failed'
                                                                : isActive
                                                                    ? 'Start assessment'
                                                                    : 'Not available'}
                                                    </button>
                                                </div>
                                            </>
                                        ),
                                    }

                                })}
                            />
                        )}

                    </Grid>
                </>
                }
            />
        </>
    );
}