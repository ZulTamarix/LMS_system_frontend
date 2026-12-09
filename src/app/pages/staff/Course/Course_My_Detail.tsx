import { useEffect, useRef, useState } from "react";
import { useBlocker, useLocation, useNavigate } from "react-router";
import { ArrowLeft, Award, CheckCircle, Check, Clock, FileText, Info, PlayCircle, Video, BookOpen, ExternalLink, ClipboardCheck } from "lucide-react"; // npm i lucide-react
import { Course_type } from "../../../interfaces/course";
import { File_type } from "../../../interfaces/file";
import Card from "../../../components/ui_2nd/Card";
import api, {api_file_play} from "../../../api/axios";

// #region 0) --> config
    const formatTime = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
    const formatSize = (bytes: number) => bytes > 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`;

// #endregion


export default function Course_My() {


    // #region 1) --> useState

        // router
        const location = useLocation();
        const navigate = useNavigate();

        // loading
        const [isLoading, setIsLoading] = useState(false)

        // data
        const [course] = useState<Course_type | null>(location.state?.course || null);
        // leave protection
        const storageKey = `course_open_${course?.id}`;
        const [isReloaded] = useState(() => sessionStorage.getItem(storageKey) === "1");
        const hasRedirectedRef = useRef(false); // stops the redirect from running twice (React StrictMode)
        const isActive = !!course && !isReloaded;
        const blocker = useBlocker(isActive); // back arrow, sidebar links, browser back button

        // material
        const [tab, setTab] = useState<"video" | "pdf" | null>(null); // null = first available tab
        const [selectedId, setSelectedId] = useState<number | null>(null); // null = first file in the tab
        const [doneFiles, setDoneFiles] = useState<number[]>( // ids of watched / read files
                                                                () => course?.files
                                                                    ?.filter((f) => f.material?.mat_status === "completed")
                                                                    .map((f) => f.id) ?? []
                                                            );

        // steps
        const STEPS = [
            "Watch the Video and Read Study Guide (PDF)",
            ...(course?.crs_isAssessment == 1 ? ["Take Assessment"] : []),
            "Get Certificate"
        ];

        // progress
        const [enrollment, setEnrollment] = useState(course?.enrollment);
        const erlProgress = enrollment?.erl_progress ?? 0;
        const erlStatus = enrollment?.erl_status;

        // journey position: 0 = materials, 1 = assessment, 2 = certificate, 3 = all done
        // const extraSteps =
        //     erlStatus === "phase_3" ? 3 :
        //     erlStatus === "phase_2" ? (erlProgress >= 100 ? 2 : 1) :
        //     0;
        const extraSteps =
            erlStatus === "phase_3" ? STEPS.length :
            erlStatus === "phase_2" ? (erlProgress >= 100 ? 2 : 1) :
            0;

        // files
        const byOrder = (a: File_type, b: File_type) => a.fil_order - b.fil_order || a.id - b.id;
        const videos = course?.files?.filter((f) => f.fil_type === "video").sort(byOrder) || [];
        const pdfs = course?.files?.filter((f) => f.fil_type === "pdf").sort(byOrder) || [];
        // const videos = course?.files?.filter((f) => f.fil_file?.toLowerCase().endsWith(".mp4")).sort(byOrder) || [];
        // const pdfs = course?.files?.filter((f) => f.fil_file?.toLowerCase().endsWith(".pdf")).sort(byOrder) || [];

        // progress: materials = first 50% (split evenly by file), assessment = +25%, certificate = +25%
        const totalFiles = videos.length + pdfs.length;
        const doneCount = doneFiles.length;
        const materialDone = totalFiles > 0 && doneCount >= totalFiles;
        // const completedSteps = materialDone ? 1 + extraSteps : 0; // index of the current step in STEPS
        // const percent = Math.round((totalFiles ? (doneCount / totalFiles) * 50 : 0) + (materialDone ? extraSteps * 25 : 0));
        // const isCompleted = completedSteps === STEPS.length;
        const percent = erlProgress; // the DB is the source of truth
        const isCompleted = erlStatus === "phase_3";
        
        // tabs
        const tabs = [
            videos.length > 0 && { key: "video" as const, label: "Videos", count: videos.length, Icon: PlayCircle },
            pdfs.length > 0 && { key: "pdf" as const, label: "Study Guides (PDF)", count: pdfs.length, Icon: FileText },
        ].filter(Boolean) as { key: "video" | "pdf"; label: string; count: number; Icon: typeof PlayCircle }[];
        const activeTab = tab ?? tabs[0]?.key;
        const list = activeTab === "video" ? videos : pdfs;
        const current = list.find((f) => f.id === selectedId) ?? list[0]; // undefined if the course has no files
        const currentIndex = current ? list.indexOf(current) : -1;

        // prevent error
        if (!course) 
            return <div className="p-8 text-center text-gray-600">Course not found.</div>;

    // #endregion


    // #region 2) --> useEffect
        // in-app navigation: confirm before leaving
        useEffect(() => {
            if (blocker.state !== "blocked") return;

            if (window.confirm("Leave this page?")) {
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

    // #endregion


    // #region 3) --> method
        const switchTab = (key: "video" | "pdf") => {
            setTab(key);
            setSelectedId(null);
        };

        // When a video ends: mark it watched and jump to the next video if there is one
        const handleVideoEnded = () => {
            if (!current) return;

            // only save progress if not already completed
            if (!doneFiles.includes(current.id)) {
                handleUpdate_enrollment('progress', current.id);
            }

            // always jump to the next video
            const next = list[currentIndex + 1];
            if (next) setSelectedId(next.id);
        };
        
        const handleUpdate_enrollment = async(type: 'progress' | 'phase_2' | 'phase_3', id?: number ) => {

            // loading
            setIsLoading(true)

            try {

                // a. update 'enrollment' progress + 'material' status
                if(type == 'progress') {
                    // UPDATE in database
                    // const progress = Math.ceil( ( (doneCount+1) /totalFiles) * 50)
                    const progress = Math.ceil(
                        ((doneCount + 1) / totalFiles) * (course.crs_isAssessment == 1 ? 50 : 100)
                    );
                    await api.put(`/enrollment/${course.enrollment?.id}`, {
                        fil_id: id, 
                        erl_progress: progress,

                        switch: 'progress'
                    });
                    
                    // UPDATE progress visually
                    setEnrollment((prev) => prev && { ...prev, erl_progress: progress });
                    setDoneFiles((prev) => (prev.includes(id!) ? prev : [...prev, id!]));
                }
                // b. update 'enrollment' status
                else if(type == 'phase_2' || type == 'phase_3') {

                    // UPDATE in database
                    await api.put(`/enrollment/${course.enrollment?.id}`, {
                        erl_id: course.enrollment?.id,
                        crs_id: course.id,
                        switch: type
                    });
                    
                    // UPDATE step visually
                    setEnrollment((prev) => 
                        prev && { ...prev, erl_status: type === "phase_2" ? "phase_2" : "phase_3" }
                    );
                }

            }
            catch(error) {
                console.error('Error:', error); // use only to remove warning on vscode
                // console.error('Response status:', error.response?.data);
            }
            finally {
                setIsLoading(false)
            }
        };
       
    //#endregion


    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-0">
            {/* Header */}
            <div className="mb-4 flex items-start gap-3">
                <button onClick={() => navigate(-1)} className="cursor-pointer mt-1 p-1">
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 className="text-xl font-bold">Course Details</h1>
                    <p className="text-sm text-gray-600">{percent}% Complete</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {/* ===== LEFT COLUMN ===== */}
                <div className="space-y-4 lg:col-span-2">
                    
                    {/* Materials */}
                    <Card>
                        <div className="mb-4">
                            <h2 className="font-bold text-gray-900">Course Materials</h2>
                            <p className="text-xs text-gray-500">Choose how you want to learn this topic.</p>
                        </div>

                        {/* Tabs (only when the course has both types) */}
                        {tabs.length > 1 && (
                            <div className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1">
                                {tabs.map(({ key, label, count, Icon }) => (
                                    <button
                                        key={key}
                                        onClick={() => switchTab(key)}
                                        className={`cursor-pointer flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition ${
                                            activeTab === key ? "bg-white text-blue-700 shadow-sm" : "text-gray-500 hover:text-gray-800"
                                        }`}
                                    >
                                        <Icon size={16} /> {label}
                                        <span className="rounded-full bg-gray-200 px-1.5 text-[11px] text-gray-600">{count}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                        <div className="mt-4">
                            {/* Viewer */}
                            {current && activeTab === "video" && (
                                <video
                                    key={current.id}
                                    src={api_file_play + current.fil_file}
                                    controls
                                    onEnded={handleVideoEnded}
                                    className="aspect-video w-full rounded-xl bg-black shadow-md"
                                    preload="auto"
                                />
                            )}
                            {current && activeTab === "pdf" && (
                                <iframe
                                    key={current.id}
                                    src={api_file_play + current.fil_file}
                                    title={current.fil_title}
                                    className="h-[480px] w-full rounded-xl border border-gray-200 shadow-sm"
                                />
                            )}

                            {/* Details of the selected file */}
                            {current && (
                                <div className="mt-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <h3 className="text-base font-bold text-gray-900">{current.fil_title}</h3>
                                            <p className="mt-1 text-sm leading-relaxed text-gray-600">{current.fil_description}</p>
                                        </div>
                                        {doneFiles.includes(current.id) && (
                                            <span className="flex shrink-0 items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-[11px] font-semibold text-green-700">
                                                <Check size={12} strokeWidth={3} /> {activeTab === "video" ? "Watched" : "Read"}
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                                        {activeTab === "video" ? (
                                            <span className="flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-gray-700">
                                                <Clock size={13} /> {formatTime(current.fil_duration)} mins
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-gray-700">
                                                <FileText size={13} /> {formatSize(current.fil_size)}
                                            </span>
                                        )}
                                        <span className="rounded-full bg-gray-100 px-3 py-1 text-gray-700">
                                            {activeTab === "video" ? "Video" : "Guide"} {currentIndex + 1} of {list.length}
                                        </span>
                                        {activeTab === "pdf" && !doneFiles.includes(current.id) && (
                                            <button onClick={() => handleUpdate_enrollment('progress', current.id)} disabled={isLoading}
                                                className={`flex items-center gap-1.5 rounded-lg px-3 py-1 font-semibold text-white ${
                                                    isLoading
                                                        ? "cursor-not-allowed bg-blue-400 opacity-60"
                                                        : "cursor-pointer bg-blue-600 hover:bg-blue-700"
                                                }`}
                                            >
                                                <Check size={13} strokeWidth={3} />
                                                Mark as read
                                            </button>
                                        )}

                                        <a
                                            href={api_file_play + current.fil_file}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="ml-auto flex items-center gap-1.5 text-blue-600 hover:underline"
                                        >
                                            <ExternalLink size={13} /> Open file
                                        </a>
                                    </div>
                                </div>
                            )}

                            {/* Playlist (only when there is more than one file of this type) */}
                            {current && list.length > 1 && (
                                <div className="mt-5 border-t border-gray-100 pt-4">
                                    <p className="mb-2 text-xs font-semibold text-gray-800">
                                        {activeTab === "video" ? "All videos" : "All study guides"} ({list.length})
                                    </p>
                                    <ul className="space-y-2">
                                        {list.map((f, i) => {
                                            const active = f.id === current.id;
                                            const done = doneFiles.includes(f.id);
                                            return (
                                                <li key={f.id}>
                                                    <button
                                                        onClick={() => setSelectedId(f.id)}
                                                        className={`cursor-pointer flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                                                            active
                                                                ? "border-blue-300 bg-blue-50"
                                                                : "border-gray-200 bg-white hover:border-blue-200 hover:bg-gray-50"
                                                        }`}
                                                    >
                                                        <span
                                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                                                done
                                                                    ? "bg-green-500 text-white"
                                                                    : active
                                                                    ? "bg-blue-600 text-white"
                                                                    : "bg-gray-100 text-gray-500"
                                                            }`}
                                                        >
                                                            {done ? <Check size={14} strokeWidth={3} /> : i + 1}
                                                        </span>
                                                        <span className="min-w-0 flex-1">
                                                            <span className="block truncate text-sm font-semibold text-gray-900">{f.fil_title}</span>
                                                            <span className="block text-[11px] text-gray-500">
                                                                {f.fil_type === "video" ? `${formatTime(f.fil_duration)} mins` : formatSize(f.fil_size)}
                                                            </span>
                                                        </span>
                                                        {active && (
                                                            <span className="shrink-0 text-[11px] font-semibold text-blue-700">
                                                                {f.fil_type === "video" ? "Now playing" : "Viewing"}
                                                            </span>
                                                        )}
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            )}

                            {/* Course has neither a video nor a PDF */}
                            {tabs.length === 0 && (
                                <p className="rounded-xl bg-gray-50 py-10 text-center text-sm text-gray-500">
                                    No learning material has been added to this course yet.
                                </p>
                            )}
                        </div>
                    </Card>

                    {/* Info banner */}
                    <div className="flex gap-3 rounded-xl border border-blue-300 bg-blue-50 p-4 text-xs text-blue-700">
                        <Info size={16} className="shrink-0" />
                        <div>
                           <p>
                                {videos.length && pdfs.length
                                    ? "Watch every video and read every study guide (PDF)."
                                    : videos.length
                                    ? "Watch every video to continue."
                                    : "Read every study guide (PDF) to continue."}
                            </p>
                            <p className="font-semibold">Complete all materials before proceeding to the assessment.</p>
                        </div>
                    </div>

                    {/* Course info */}
                    <Card>
                        {/* a. Intro */}
                        <h2 className="mb-2 font-bold">Course Information</h2>
                     
                        {/* b. Title */}
                        <div className="mt-3 flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                                <BookOpen size={22} />
                            </div>
                            <div className="min-w-0">
                                <h3 className="text-lg font-bold leading-tight text-gray-900">{course.crs_title}</h3>
                                <span className="mt-1 inline-block rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">
                                    {course.category?.cat_name}
                                </span>
                            </div>
                        </div>

                        {/* c. Description */}
                        <div className="mt-4 rounded-xl bg-blue-50/60 p-4">
                            <p className="mb-3 text-xs font-semibold text-gray-800">What you'll learn</p>
                            <ul className="space-y-2">
                                {course.crs_description
                                    .split("\n")
                                    .filter((line) => line.trim())
                                    .map((line, i) => (
                                        <li key={i} className="flex items-start gap-2.5 text-xs leading-relaxed text-gray-700">
                                            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                                                <Check size={10} strokeWidth={3} />
                                            </span>
                                            {line}
                                        </li>
                                    ))}
                            </ul>
                        </div>

                        {/* d. Info */}
                        <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs">
                            <div className="rounded-lg border bg-gray-50 p-3">
                                <Clock size={20} className="mx-auto text-blue-600" />
                                <p className="mt-1 text-gray-600">Duration</p>
                                <p className="font-bold">{course.crs_duration} mins</p>
                            </div>
                            <div className="rounded-lg border bg-gray-50 p-3">
                                <Video size={20} className="mx-auto text-blue-600" />
                                <p className="mt-1 text-gray-600">Materials</p>
                                <p className="font-bold">{videos.length} video · {pdfs.length} PDF</p>
                            </div>
                            <div className="rounded-lg border bg-gray-50 p-3">
                                <CheckCircle size={20} className={`mx-auto ${isCompleted ? "text-green-600" : "text-gray-400"}`} />
                                <p className="mt-1 text-gray-600">Status</p>
                                <p className={`font-bold ${isCompleted ? "text-green-600" : "text-amber-600"}`}>
                                    {isCompleted ? "Completed" : "In progress"}
                                </p>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* ===== RIGHT COLUMN ===== */}
                <aside className="space-y-4">
                    {/* Progress ring (conic-gradient, no SVG needed) */}
                    <Card className={`text-center`}>
                        <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full" style={{ background: `conic-gradient(#2563eb ${percent}%, #dbeafe 0)` }}>
                            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-2xl font-bold">
                                {percent}%
                            </div>
                        </div>
                        <p className={`mt-3 text-sm font-bold ${isCompleted ? "text-green-600" : "text-blue-700"}`}>
                            {isCompleted ? "Completed" : "In progress"}
                        </p>

                        {isCompleted && (
                            <button onClick={() => navigate("/staff/certificates")} className="cursor-pointer mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-blue-600 py-2.5 text-sm font-semibold text-blue-700">
                                <Award size={16} /> View Certificate
                            </button>
                        )}
                    </Card>

                    {/* Journey */}
                    <Card>
                        <h2 className="mb-4 text-sm font-bold">Course Journey</h2>
                        <ol className="space-y-5">
                            {STEPS.map((title, i) => {
                                const done = i < extraSteps;
                                const current = i === extraSteps;
                                return (
                                    <li key={title} className="flex items-start gap-3">
                                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done || current ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-500"}`}>
                                            {i + 1}
                                        </span>
                                        <div className="flex-1">
                                            <p className="text-xs font-semibold">{title}</p>
                                            {/* <p className={`text-[11px] ${done ? "text-green-600" : "text-gray-400"}`}>
                                                {done ? "Completed" : current ? "In progress" : "Locked"}
                                            </p> */}
                                            <p className={`text-[11px] ${done ? "text-green-600" : current ? "text-blue-600" : "text-gray-400"}`}>
                                                {done
                                                    ? "Completed"
                                                    : current
                                                    ? i === 0
                                                        ? `In progress · ${doneCount} of ${totalFiles} done`
                                                        : "In progress"
                                                    : "Locked"}
                                            </p>
                                        </div>
                                        {done && (
                                            <span className="rounded-full bg-green-500 p-0.5 text-white">
                                                <Check size={14} />
                                            </span>
                                        )}
                                    </li>
                                );
                            })}
                        </ol>

                        {/* Placeholder actions for steps 2 and 3. Replace with your real assessment / certificate flow */}
                        {erlStatus === "phase_1" && erlProgress >= 50 && (
                            <button
                                onClick={() => handleUpdate_enrollment(course.crs_isAssessment == 1 ? "phase_2" : "phase_3")}
                                disabled={isLoading}
                                className="cursor-pointer mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2 text-sm font-semibold text-white disabled:opacity-60"
                            >
                                {course.crs_isAssessment == 1 ? (
                                    <><ClipboardCheck size={16} /> Take Assessment</>
                                ) : (
                                    <><Award size={16} /> Get Certificate</>
                                )}
                            </button>
                        )}

                        {/* {erlStatus === "phase_2" && erlProgress < 100 && (
                            <p className="mt-5 w-full rounded-lg bg-amber-50 py-2 text-center text-sm font-semibold text-amber-700">
                                Pending assessment
                            </p>
                        )} */}
                        {course.crs_isAssessment == 1 && erlStatus === "phase_2" && erlProgress < 100 && (
                            <p className="mt-5 w-full rounded-lg bg-amber-50 py-2 text-center text-sm font-semibold text-amber-700">
                                Pending assessment
                            </p>
                        )}

                        {erlStatus === "phase_3" && (
                            <p className="mt-5 w-full rounded-lg bg-green-100 py-2 text-center text-sm font-semibold text-green-700">
                                Completed
                            </p>
                        )}

                        {/* {erlStatus === "phase_1" && erlProgress >= 50 && (
                            <button
                                onClick={() => handleUpdate_enrollment("phase_2")}
                                disabled={isLoading}
                                className="cursor-pointer mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2 text-sm font-semibold text-white disabled:opacity-60"
                            >
                                <ClipboardCheck size={16} /> Take Assessment
                            </button>
                        )} */}
                       {erlStatus === "phase_2" && erlProgress >= 100 && (
                        <button
                                onClick={() => handleUpdate_enrollment("phase_3")}
                                disabled={isLoading}
                                className="cursor-pointer mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2 text-sm font-semibold text-white disabled:opacity-60"
                            >
                                <Award size={16} /> Get Certificate
                            </button>
                        )}
                    </Card>

                    {/* Congratulations */}
                    {isCompleted && (
                        <section className="rounded-2xl bg-green-100 border border-green-400 p-6 text-center">
                            <Award size={40} className="mx-auto mb-3 text-green-600" />
                            <h3 className="text-sm font-bold">Congratulations!</h3>
                            <p className="text-xs text-gray-600">You have earned your certificate.</p>
                        </section>
                    )}
                
                </aside>
            </div>
        </div>
    );
}