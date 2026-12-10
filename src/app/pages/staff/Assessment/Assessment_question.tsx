import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useBlocker, useLocation, useNavigate } from "react-router";
import { Assessment_type } from "../../../interfaces/assessment";
import { ArrowLeft, ChevronLeft, ChevronRight, ClipboardList, Clock, CheckCircle2, ShieldCheck, Leaf, XCircle, RotateCcw, LockKeyhole } from "lucide-react";
import api from "../../../api/axios";
import Alert from "../../../components/ui_2nd/Alert";
import { User_type } from "../../../interfaces/user";


// #region 0) --> config
    const QUESTIONS_PER_PAGE = 3;
    const OPTION_KEYS = ["A", "B", "C", "D"] as const;
    type OptionKey = (typeof OPTION_KEYS)[number];

    // TEMP: force 1st attempt to fail until attempt logic is implemented

    // ---------- helpers ----------
    const formatTime = (totalSeconds: number) => {
        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;
        return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
    };

// #endregion 


export default function Assessment_question() {


    // #region 1) --> useState

        // router
        const location = useLocation();
        const navigate = useNavigate();

        // data
        const [assessment] = useState<Assessment_type | null>(
            location.state?.assessment || null
        );

        // prevent refresh
        const storageKey = `assessment_in_progress_${assessment?.id}`;
        const [isReloaded] = useState(() => sessionStorage.getItem(storageKey) === "1");
        const hasRedirectedRef = useRef(false); // stops the redirect from running twice (React StrictMode)

        // attempt
        const MAX_ATTEMPTS = 3; // fixed limit
        const attemptsLeftFromDb = assessment?.score?.scr_attempt ?? MAX_ATTEMPTS; // remaining attempts saved in database
        const noAttemptsLeft = attemptsLeftFromDb <= 0; // opened the page with no attempts left

        // sorted questions
        const questions = useMemo(
            () =>
                [...(assessment?.questions ?? [])].sort(
                    (a, b) => Number(a.qst_order) - Number(b.qst_order)
                ),
            [assessment]
        );

        // values derived from assessment
        const totalQuestions = assessment?.asm_question_total ?? questions.length;
        const totalPages = Math.max(1, Math.ceil(totalQuestions / QUESTIONS_PER_PAGE));
        const totalSeconds = Number(assessment?.asm_timeLimit ?? 0) * 60;
        const requiredCorrect = assessment?.asm_question_required ?? 0;
        const passingPercent = totalQuestions
            ? Math.round((requiredCorrect / totalQuestions) * 100)
            : 0;

        // state
        const [page, setPage] = useState(0);
        const [answers, setAnswers] = useState<Record<number, OptionKey>>({});
        const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
        const [attempt, setAttempt] = useState(MAX_ATTEMPTS - attemptsLeftFromDb + 1); // 1-based
        const [isLoading, setIsLoading] = useState(false)
        const [isAlert, setIs_alert] = useState(false);
        const [score, setScore] = useState('')
        const [result, setResult] = useState<{
            correct: number;
            score: number;
            passed: boolean;
            timedOut: boolean;
        } | null>(null);

        // ref (always holds the latest answers, so submit() never reads stale state)
        const answersRef = useRef(answers);
        answersRef.current = answers;
        const hasAutoUpdatedRef = useRef(false); // makes sure the auto update runs only once

        // values derived from state
        const attemptsLeft = MAX_ATTEMPTS - (attempt - 1);
        const pageQuestions = questions.slice(
            page * QUESTIONS_PER_PAGE,
            page * QUESTIONS_PER_PAGE + QUESTIONS_PER_PAGE
        );
        const firstQuestionNo = page * QUESTIONS_PER_PAGE + 1;
        const isLastPage = page === totalPages - 1;
        const timePercent = totalSeconds ? (secondsLeft / totalSeconds) * 100 : 0;

        // leave protection
        const isActive = !!assessment && !noAttemptsLeft && !isReloaded;   // page is open (quiz or result screen)
        const isInProgress = isActive && !result;                          // quiz still running
        const blocker = useBlocker(isInProgress);

    // #endregion


    // #region 2) --> method
        const selectAnswer = (qId: number, key: OptionKey) => setAnswers((prev) => ({ ...prev, [qId]: key }));
        
        const submit = useCallback(
            (timedOut = false) => {
                const correct = questions.filter(
                    (q) => answersRef.current[q.id] === q.qst_answer
                ).length;

                const score = totalQuestions
                    ? Math.round((correct / totalQuestions) * 100)
                    : 0;

                const passed = correct >= requiredCorrect;
                // console.log('correct = ',correct)
                // console.log('required = ',totalQuestions)
                const totalScore = String(correct).concat(`/`,String(totalQuestions))
                setScore(totalScore)

                setResult({ correct, score, passed, timedOut });
                setIsLoading(true);
            },
            [questions, totalQuestions, requiredCorrect]
        );

        const handleSubmit = () => {
            const unanswered = totalQuestions - Object.keys(answers).length;
            if (
                unanswered > 0 &&
                !window.confirm(
                    `You have ${unanswered} unanswered question${unanswered > 1 ? "s" : ""}. Submit anyway?`
                )
            )
                return;

            submit(false);
        };

        const handleRetry = () => {
            hasAutoUpdatedRef.current = false; // allow the next result to decrement again
            setAnswers({});
            setPage(0);
            setSecondsLeft(totalSeconds);
            setResult(null);
        };

        const handleUpdate_score = async (type: 'pass' | 'retry') => {
            
            // loading
            setIsLoading(true);

            try {
                // UPDATE in database
                if(type === 'pass') {
                    await api.put(`/score/${assessment?.score?.id}`, {
                        erl_id: assessment?.score?.scr_erl_id,
                        crs_id: assessment?.asm_crs_id,
                        scr_score: score,
                        switch: 'passed'
                    });
                }
                else if (type === 'retry') {
                    await api.put(`/score/${assessment?.score?.id}`, {
                        scr_score: score,
                        switch: 'attempt'
                    });

                    // UPDATE attempt visually
                    setAttempt((a) => a + 1);
                }
            }
            catch (error) {
                console.error('Error:', error);
                // console.error('Error:', error.response.data);
            }
            finally {
                setIsLoading(false);
            }
        };

        const handleCreate_payment = async () => {
            
            // loading
            setIsLoading(true);

            try {
                // UPDATE in database
                await api.post(`/payment`, {
                    pym_erl_id: assessment?.course?.enrollment?.id,
                    pym_asm_id: assessment?.id
                    // switch: 'attempt'
                });

                setIs_alert(false);
                navigate(-1)
            }
            catch (error) {
                console.error('Error:', error);
            }
            finally {
                setIsLoading(false);
            }
        }

    // #endregion


    // #region 3) --> useEffect

        // countdown
        useEffect(() => {
            if (result || !assessment || noAttemptsLeft) 
                return;

            const id = setInterval(() => {
                setSecondsLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(id);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

            return () => clearInterval(id);

        }, [result, assessment, noAttemptsLeft]);

        // auto submit when time is up
        useEffect(() => {
            if (secondsLeft === 0 && totalSeconds > 0 && !result) submit(true);
        }, [secondsLeft, totalSeconds, result, submit]);

        // in-app navigation: confirm before leaving
        useEffect(() => {
            if (blocker.state !== "blocked") return;

            if (window.confirm("Leave this assessment? Your answers will be lost.")) {
                blocker.proceed();
            } else {
                blocker.reset();
            }
        }, [blocker]);

        // refresh detection: leave the page and go back
        useEffect(() => {
            if (isReloaded) {
                if (!hasRedirectedRef.current) {
                    hasRedirectedRef.current = true;
                    sessionStorage.removeItem(storageKey);
                    navigate(-1);
                }
                return;
            }

            if (!isActive) return;

            sessionStorage.setItem(storageKey, "1");
            return () => sessionStorage.removeItem(storageKey); // only runs on a normal exit (unmount)
        }, [isReloaded, isActive, storageKey, navigate]);

        // result screen appeared -> use up one attempt in the database, once per result
        useEffect(() => {
            if (!result || hasAutoUpdatedRef.current) return;

            hasAutoUpdatedRef.current = true;

            if(result.passed)
                handleUpdate_score('pass');
            else
                handleUpdate_score('retry');
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [result]);
    
    // #endregion


    // #region 4) --> GUARD (must stay after every hook above)

        if (isReloaded) {
            return null; // redirecting, render nothing
        } 
        if (!assessment) {
            return (
                <div className="min-h-screen bg-gray-50 p-4 md:p-0">
                    <div className="rounded-xl border border-gray-200 bg-white p-6 text-center">
                        <p className="text-gray-700">Assessment not found.</p>
                        <button onClick={() => navigate(-1)} className="cursor-pointer mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
                            Go back
                        </button>
                    </div>
                </div>
            );
        }
        if (noAttemptsLeft) {
            return (
                <>
                    <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                        {/* Status */}
                        <div className="px-6 pb-6 pt-8 text-center sm:px-8">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 ring-8 ring-rose-50/60">
                                <LockKeyhole size={26} className="text-rose-600" aria-hidden="true" />
                            </div>

                            <h2 className="mt-5 text-xl font-semibold tracking-tight text-gray-900">
                                No attempts left
                            </h2>
                            <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-gray-600">
                                You've used all {MAX_ATTEMPTS} attempts for this assessment. Pay the retake fee to try again.
                            </p>
                        </div>

                        {/* Retake price */}
                        <div className="mx-6 flex items-center justify-between rounded-xl bg-gray-50 px-5 py-4 ring-1 ring-inset ring-gray-200 sm:mx-8">
                            <span className="text-sm font-medium text-gray-600">Retake fee</span>
                            <span className="text-2xl font-bold tabular-nums text-gray-900">
                                <span className="mr-1 text-sm font-semibold text-gray-500">RM</span>
                                {Number(assessment.asm_price_retake).toFixed(2)}
                            </span>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col-reverse gap-3 p-6 sm:flex-row sm:p-8 sm:pt-6">
                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                            >
                                <ArrowLeft size={16} aria-hidden="true" />
                                Back to course
                            </button>

                            <button
                                type="button"
                                onClick={() => setIs_alert(true)}
                                disabled={isLoading}
                                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <RotateCcw size={16} aria-hidden="true" />
                                Retake assessment
                            </button>
                        </div>
                    </div>
                    
                    {/* Retake assessment */}
                    <Alert
                        open={isAlert}
                        title="Retake assessment?"
                        description="By proceeding, you agree to pay the assessment fee to retake this assessment."
                        isLoading={isLoading}
                        confirmLabel="Proceed to Payment"
                        onCancel={() => setIs_alert(false)}
                        onConfirm={() => {
                            // Handle payment
                            handleCreate_payment()
                        }}
                    />
                </>
            );
        }

    // #endregion


    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-0">
            {/* Header */}
            <div className="mb-4 flex items-start gap-3">
                <button onClick={() => navigate(-1)} className="cursor-pointer mt-1 p-1">
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 className="text-xl font-bold">{assessment.asm_title}</h1>
                    <p className="text-sm text-gray-600">Assessment</p>
                </div>
            </div>

            {/* Body */}
            <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
                
                {/* ================= LEFT ================= */}
                <div className="rounded-2xl border border-gray-400 bg-white p-4 md:p-5">
                    {result ? (
                        /* ---------- Result ---------- */
                        <div className="flex flex-col items-center py-10 text-center">
                            {result.passed ? (
                                <CheckCircle2 size={56} className="text-green-600" />
                            ) : (
                                <XCircle size={56} className="text-red-500" />
                            )}
                            <h2 className="mt-4 text-2xl font-bold">
                                {result.passed ? "You passed" : "You did not pass"}
                            </h2>
                            {result.timedOut && (
                                <p className="mt-1 text-sm text-red-500">
                                    Time ran out and your answers were submitted.
                                </p>
                            )}
                            <p className="mt-2 text-gray-600">
                                You answered {result.correct} of {totalQuestions} correctly
                            </p>
                            <div className="mt-3 rounded-lg bg-gray-100 px-4 py-3">
                                <p className="text-2xl font-bold text-gray-900">
                                    {result.score}%
                                </p>
                                <p className="mt-1 text-xs text-black">
                                    Required to pass: {requiredCorrect} / {totalQuestions} correct answers
                                </p>
                            </div>

                            <div className="mt-6 flex flex-wrap justify-center gap-3">
                                <button onClick={() => navigate(-1)} className="cursor-pointer rounded-lg border border-primary px-5 py-2 text-sm font-semibold text-primary">
                                    Back to course
                                </button>
                                {/* {!result.passed && !isLoading && attemptsLeft > 0 && ( */}
                                {!result.passed && attemptsLeft > 0 && (
                                   <button onClick={handleRetry} disabled={isLoading} className="cursor-pointer rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
                                        Try again
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Title row */}
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-xl font-bold">Assessment</h2>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Answer all questions to complete the assessment. You must
                                        achieve at least {passingPercent}% to pass.
                                    </p>
                                </div>
                                <span className="shrink-0 rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700">
                                    Question {firstQuestionNo} of {totalQuestions}
                                </span>
                            </div>

                            {/* Attempts + status */}
                            <div className="mt-4 grid grid-cols-2 rounded-xl border border-blue-400 bg-blue-100 p-4">
                                <div className="flex items-center gap-3">
                                    <ClipboardList size={28} className="text-blue-600" />
                                    <div>
                                        <p className="text-xs font-semibold text-gray-700">
                                            Attempt Limits Left
                                        </p>
                                        <p className="text-lg font-bold">
                                            {attemptsLeft} / {MAX_ATTEMPTS}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 border-l border-blue-100 pl-4">
                                    <ShieldCheck size={28} className="text-green-600" />
                                    <div>
                                        <p className="text-xs font-semibold text-gray-700">
                                            Assessment Status
                                        </p>
                                        <span className="mt-1 inline-block rounded bg-green-100 px-2 py-0.5 text-xs font-medium capitalize text-green-700">
                                            {assessment.asm_status}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Questions */}
                            <div className="mt-4 divide-y divide-gray-200 rounded-xl border border-gray-400">
                                {pageQuestions.map((q, idx) => (
                                    <div key={q.id} className="p-4">

                                        {/* a. question */}
                                        <p className="text-sm font-bold text-gray-900">
                                            {firstQuestionNo + idx}. {q.qst_question}
                                        </p>

                                        {/* b. answer */}
                                        <div role="radiogroup" aria-label={q.qst_question} className="mt-3 space-y-2">
                                            {OPTION_KEYS.map((key) => {
                                                const text = (q as unknown as Record<string, string>)[
                                                    `qst_option_${key}`
                                                ];
                                                const selected = answers[q.id] === key;
                                                return (
                                                    <label
                                                        key={key}
                                                        className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-xs transition-colors ${
                                                            selected
                                                                ? "border-blue-500 bg-blue-100"
                                                                : "border-gray-400 hover:bg-gray-50"
                                                        }`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name={`question-${q.id}`}
                                                            checked={selected}
                                                            onChange={() => selectAnswer(q.id, key)}
                                                            className="h-4 w-4 accent-blue-600"
                                                        />
                                                        <span>
                                                            <span className="font-bold">{key}.</span> {text}
                                                        </span>
                                                    </label>
                                                );
                                            })}
                                        </div>

                                    </div>
                                ))}

                                {/* Navigation */}
                                <div className="flex items-center justify-between p-4">
                                    <button onClick={() => setPage((p) => p - 1)} disabled={page === 0} className="cursor-pointer flex items-center gap-1 rounded-lg border border-primary px-5 py-2 text-sm font-semibold text-primary disabled:cursor-not-allowed disabled:opacity-40">
                                        <ChevronLeft size={16} /> Previous
                                    </button>

                                    {isLastPage ? (
                                        <button onClick={handleSubmit} className="cursor-pointer rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-white">
                                            Submit
                                        </button>
                                    ) : (
                                        <button onClick={() => setPage((p) => p + 1)} className="cursor-pointer flex items-center gap-1 rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-white">
                                            Next <ChevronRight size={16} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* ================= RIGHT ================= */}
                <aside className="space-y-3 lg:sticky lg:top-4 lg:self-start">

                    {/* Course */}
                    <div className="rounded-2xl border border-gray-400 bg-gray-100 p-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-50">
                                <Leaf size={22} className="text-green-600" />
                            </div>
                            <div>
                                <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-600">
                                    {assessment.course?.crs_code} Course
                                </span>
                                <p className="mt-1 text-sm font-bold leading-snug">
                                    {assessment.course?.crs_title}
                                </p>
                            </div>
                        </div>
                        <p className="mt-3 line-clamp-2 whitespace-pre-line text-xs text-gray-500">
                            {assessment.course?.crs_description}
                        </p>
                    </div>

                    {/* Time */}
                    <div className="rounded-2xl border border-red-400 bg-red-100 p-4">
                        <div className="flex items-center gap-3">
                            <Clock size={32} className="text-red-500" />
                            <div>
                                <p className="text-xs font-semibold text-gray-700">
                                    Time Remaining
                                </p>
                                <p className="text-2xl font-bold tabular-nums text-red-600">
                                    {formatTime(secondsLeft)}
                                </p>
                            </div>
                        </div>
                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-red-100">
                            <div
                                className="h-full rounded-full bg-red-600 transition-all duration-1000 ease-linear"
                                style={{ width: `${timePercent}%` }}
                            />
                        </div>
                    </div>

                    {/* Passing score */}
                    <div className="rounded-2xl border border-green-400 bg-green-100 p-4">
                        <div className="flex items-center gap-3">
                            <CheckCircle2 size={32} className="text-green-600" />
                            <div>
                                <p className="text-xs font-semibold text-gray-700">
                                    Passing Score
                                </p>
                                <p className="text-2xl font-bold">{passingPercent}%</p>
                            </div>
                        </div>
                        <p className="mt-2 text-[11px] text-gray-500">
                            You need at least {requiredCorrect} out of {totalQuestions} correct
                            answers to pass.
                        </p>
                    </div>

                    {/* Attempts */}
                    <div className="rounded-2xl border border-blue-400 bg-blue-100 p-4">
                        <div className="flex items-center gap-3">
                            <ClipboardList size={28} className="text-blue-600" />
                            <div>
                                <p className="text-xs font-semibold text-gray-700">
                                    Attempt Limits Left
                                </p>
                                <p className="text-xl font-bold">
                                    {attemptsLeft} / {MAX_ATTEMPTS}
                                </p>
                            </div>
                        </div>
                        <p className="mt-2 text-[11px] text-gray-500">
                            You can re-attempt the assessment until attempts are used up.
                        </p>
                    </div>

                    {/* Status */}
                    {/* <div className="rounded-2xl border border-green-400 bg-green-50 p-4">
                        <div className="flex items-center gap-3">
                            <ShieldCheck size={28} className="text-green-600" />
                            <div>
                                <p className="text-xs font-semibold text-gray-700">
                                    Assessment Status
                                </p>
                                <span className="mt-1 inline-block rounded bg-green-100 px-2 py-0.5 text-xs font-medium capitalize text-green-700">
                                    {assessment.asm_status}
                                </span>
                            </div>
                        </div>
                        <p className="mt-2 text-[11px] text-gray-500">
                            This assessment is currently {assessment.asm_status}.
                        </p>
                    </div> */}
                    
                </aside>

            </div>
        </div>
    );
}