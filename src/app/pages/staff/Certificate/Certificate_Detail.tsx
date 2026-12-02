import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Enrollment_type } from "../../../interfaces/enrollment";
import { ArrowLeft, Award, BookOpen, CalendarDays, CircleCheckBig, Download, Loader2, Share2 } from "lucide-react";
import Grid from "../../../components/ui_2nd/Grid";


export default function Certificate_Detail() {


    // #region 1) --> useState

        // router
        const navigate = useNavigate();
        const location = useLocation();

        // data
        const [enrollment] = useState<Enrollment_type | null>(location.state?.enrollment || null);

        // pdf
        const certificateRef = useRef<HTMLElement>(null);
        const [isDownloading, setIsDownloading] = useState(false);

        // tailwind
        const DETAIL = "flex flex-col items-center gap-1 rounded-lg bg-white border-2 border-slate-400 px-4 py-4 shadow-sm"
        const SHARE = "cursor-pointer flex flex-col items-center gap-1 rounded-xl border-2 border-slate-400 bg-white px-4 py-5 text-center shadow-sm hover:border-blue-800 hover:bg-blue-50 transition-colors"

    // #endregion


    // #region 2) --> method

        const courseTitle = enrollment?.course?.crs_title ?? "-";
        const certificateNo = enrollment?.certificate?.crt_no ?? "-";

        const completedDate = enrollment?.certificate?.crt_date_completed
            ? new Date(enrollment.certificate.crt_date_completed).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
              })
            : "-";

        const handleDownload = async () => {
            if (!certificateRef.current || isDownloading) return;

            // Open tab synchronously to avoid popup blockers
            const previewTab = window.open("", "_blank");

            if (previewTab) {
                previewTab.document.title = "Generating certificate...";
                previewTab.document.body.innerHTML =
                    "<p style='font-family:sans-serif;padding:24px;color:#475569'>Generating certificate...</p>";
            }

            setIsDownloading(true);

            try {
                const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
                    import("html2canvas-pro"),
                    import("jspdf"),
                ]);

                const el = certificateRef.current;

                const canvas = await html2canvas(el, {
                    scale: 2,
                    backgroundColor: "#ffffff",
                    useCORS: true,
                });

                const imgData = canvas.toDataURL("image/png");

                // Always A4 portrait
                const pdf = new jsPDF({
                    orientation: "portrait",
                    unit: "mm",
                    format: "a4",
                });

                const pageWidth = pdf.internal.pageSize.getWidth();
                const pageHeight = pdf.internal.pageSize.getHeight();

                // Stretch image to fill the entire A4 page
                pdf.addImage(
                    imgData,
                    "PNG",
                    0,
                    0,
                    pageWidth,
                    pageHeight
                );

                // Generate PDF blob
                const blob = pdf.output("blob");
                const url = URL.createObjectURL(blob);

                if (previewTab) {
                    previewTab.location.href = url;
                } else {
                    pdf.save(`Certificate-${certificateNo}.pdf`);
                }

                // Release memory later
                setTimeout(() => URL.revokeObjectURL(url), 60_000);

            } catch (err) {
                console.error(err);
                previewTab?.close();
                alert("Failed to generate the PDF. Please try again.");
            } finally {
                setIsDownloading(false);
            }
        };

        const handleShare = async () => {
            const shareData = {
                title: "Certificate of Completion",
                text: `I completed ${courseTitle}!`,
                url: window.location.href,
            };

            try {
                if (navigator.share) {
                    await navigator.share(shareData);
                } else {
                    await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
                    alert("Link copied to clipboard");
                }
            } catch {
                // user cancelled share
            }
        };

    // #endregion


    return (
        <>

            {/* Header */}
            <div className="mb-4 flex items-start justify-between gap-3 print:hidden">
                <div className="flex items-start gap-3">
                    <button onClick={() => navigate(-1)} className="cursor-pointer mt-1 p-1 text-slate-900">
                        <ArrowLeft size={22} />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Certificate</h1>
                        <p className="text-sm text-slate-700">Course Completion</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button onClick={handleShare} className="cursor-pointer inline-flex items-center gap-2 rounded-lg border-2 border-slate-400 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-gray-100">
                        <Share2 size={16} />
                        <span className="hidden sm:inline">Share</span>
                    </button>
                    <button onClick={handleDownload} disabled={isDownloading} className="cursor-pointer inline-flex items-center gap-2 rounded-lg bg-blue-800 px-4 py-2 text-sm font-medium text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60">
                        {isDownloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                        <span className="hidden sm:inline">{isDownloading ? "Preparing..." : "Download"}</span>
                    </button>
                </div>
            </div>

            <Grid className="p-10">

                {/* Banner */}
                <div className="p-4 pt-0 print:hidden">
                    <section role="status" className="relative flex items-center gap-4 overflow-hidden rounded-xl bg-emerald-700 px-5 py-4 shadow-sm">
                   
                        {/* Decorative icon */}
                        <CircleCheckBig
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-4 -bottom-6 h-32 w-32 text-emerald-600/60"
                        />

                        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white shadow">
                            <CircleCheckBig className="h-6 w-6 text-emerald-600" />
                        </div>

                        <div className="relative min-w-0">
                            <h2 className="text-lg font-bold text-white">
                                Congratulations! 🎉
                            </h2>
                            <p className="mt-1 max-w-2xl text-xs text-emerald-50 sm:text-sm">
                                You have successfully completed{" "}
                                <span className="font-bold text-white underline decoration-emerald-300 decoration-2 underline-offset-4">
                                    {courseTitle}
                                </span>{" "}
                                and earned your certificate.
                            </p>
                        </div>
                    </section>
                </div>

                {/* Certificate */}
                <div className="p-3 print:p-3">
                    <article ref={certificateRef} className="overflow-hidden rounded-2xl border-2 border-orange-500 bg-white shadow-lg [-webkit-print-color-adjust:exact] [print-color-adjust:exact]">

                        <header className="relative flex flex-col items-center overflow-hidden bg-gradient-to-br from-blue-800 via-blue-900 to-slate-950 px-6 py-8 text-center text-white">
                            {/* Header texture */}
                            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                                <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.10)_1px,transparent_1px)] [background-size:16px_16px]" />
                                <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-orange-500/20 blur-3xl" />
                                <div className="absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-blue-400/20 blur-3xl" />
                            </div>

                            <div className="relative z-10 flex flex-col items-center">
                                <Award className="h-12 w-12 text-orange-400" strokeWidth={2} />
                                <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">Certificate of Completion</h2>
                                <p className="mt-2 text-sm font-medium text-white sm:text-base">Professional Training Program</p>
                            </div>
                        </header>

                        {/* Body */}
                        <div className="relative bg-gradient-to-b from-orange-50/70 via-white to-blue-50/70 px-6 py-10 text-center sm:px-12">
                            {/* Background decoration (behind content) */}
                            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">

                                {/* Subtle dot pattern */}
                                <div className="absolute inset-0 [background-image:radial-gradient(rgba(30,58,138,0.14)_1px,transparent_1px)] [background-size:18px_18px]" />

                                {/* Soft color glows in opposite corners */}
                                <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-orange-300/30 blur-3xl" />
                                <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-blue-400/25 blur-3xl" />

                                {/* Big faint watermark */}
                                <Award
                                    className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 text-blue-900/[0.05]"
                                    strokeWidth={1}
                                />

                                {/* Double inner frame */}
                                <div className="absolute inset-3 rounded-xl border border-orange-300/70" />
                                <div className="absolute inset-5 rounded-lg border border-blue-900/10" />

                                {/* Bold corner accents */}
                                {/* <div className="absolute left-3 top-3 h-10 w-10 rounded-tl-xl border-l-4 border-t-4 border-orange-500" />
                                <div className="absolute right-3 top-3 h-10 w-10 rounded-tr-xl border-r-4 border-t-4 border-orange-500" />
                                <div className="absolute bottom-3 left-3 h-10 w-10 rounded-bl-xl border-b-4 border-l-4 border-orange-500" />
                                <div className="absolute bottom-3 right-3 h-10 w-10 rounded-br-xl border-b-4 border-r-4 border-orange-500" /> */}
                            </div>

                            {/* Content (sits above the background) */}
                            <div className="relative z-10">

                                <p className="text-base font-medium text-slate-800">This is to certify that</p>
                                <h3 className="mx-auto mt-4 inline-block border-b-4 border-orange-500 px-8 pb-2 text-4xl font-extrabold text-slate-950 sm:text-5xl">
                                    {enrollment?.user?.usr_name ?? 'No name'}
                                </h3>
                                <p className="mt-6 text-base font-medium text-slate-800">has successfully completed</p>

                                <h4 className="mt-3 text-2xl font-bold text-blue-900 sm:text-3xl">
                                    {courseTitle}
                                </h4>

                                {/* Date + ID */}
                                <div className="mx-auto mt-8 grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className={`${DETAIL}`}>
                                        <CalendarDays className="h-6 w-6 text-blue-800" />
                                        <p className="mt-1 text-sm font-medium text-slate-700">Date of Completion</p>
                                        <p className="text-base font-bold text-slate-950">{completedDate}</p>
                                    </div>

                                    <div className={`${DETAIL}`}>
                                        <Award className="h-6 w-6 text-orange-600" />
                                        <p className="mt-1 text-sm font-medium text-slate-700">Certificate ID</p>
                                        <p className="text-base font-bold text-slate-950">{certificateNo}</p>
                                    </div>
                                </div>

                                {/* Signatures */}
                                <div className="mx-auto mt-10 max-w-2xl border-t-2 border-slate-400 pt-8">
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="flex flex-col items-center">
                                            <p className="font-serif text-xl italic font-semibold text-slate-950 sm:text-2xl">John Smith</p>
                                            <div className="mt-2 w-full max-w-[180px] border-t-2 border-slate-900 pt-1">
                                                <p className="text-sm font-bold text-slate-900">Training Director</p>
                                            </div>
                                            <p className="text-xs font-medium text-slate-700 sm:text-sm">Learning &amp; Development</p>
                                        </div>

                                        <div className="flex flex-col items-center">
                                            <p className="font-serif text-xl italic font-semibold text-slate-950 sm:text-2xl">{enrollment?.user?.usr_name}</p>
                                            <div className="mt-2 w-full max-w-[180px] border-t-2 border-slate-900 pt-1">
                                                <p className="text-sm font-bold text-slate-900">Learner</p>
                                            </div>
                                            <p className="text-xs font-medium text-slate-700 sm:text-sm">{enrollment?.user?.usr_company}</p>
                                        </div>
                                    </div>

                                    {/* Seal */}
                                    <div className="mt-6 flex justify-center">
                                        <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-orange-300 bg-gradient-to-br from-blue-800 to-orange-500 shadow-xl ring-4 ring-orange-200/60 ring-offset-2 ring-offset-white">
                                            <Award className="h-11 w-11 text-white" strokeWidth={2} />
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* Footer */}
                        <footer className="border-t-2 border-gray-300 bg-gray-200 px-6 py-3 text-center">
                            <p className="text-xs font-medium text-slate-800 sm:text-sm">
                                This certificate verifies that the above-named individual has successfully completed all course requirements and demonstrated proficiency in the subject matter.
                            </p>
                        </footer>

                    </article>
                </div>

                {/* Quick actions */}
                <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-3 print:hidden">

                    <button className={`${SHARE}`} onClick={() => navigate(-1)}>
                        <Award className="h-7 w-7 text-blue-800" />
                        <span className="mt-1 text-sm font-bold text-slate-950">View All Certificates</span>
                        <span className="text-xs font-medium text-slate-700">See your achievements</span>
                    </button>

                    <button className={`${SHARE}`} onClick={() => navigate("/staff/courses/all")}>
                        <BookOpen className="h-7 w-7 text-emerald-700" />
                        <span className="mt-1 text-sm font-bold text-slate-950">Continue Learning</span>
                        <span className="text-xs font-medium text-slate-700">Explore more courses</span>
                    </button>

                    <button className={`${SHARE}`} onClick={handleShare}>
                        <Share2 className="h-7 w-7 text-blue-700" />
                        <span className="mt-1 text-sm font-bold text-slate-950">Share Achievement</span>
                        <span className="text-xs font-medium text-slate-700">Tell others about it</span>
                    </button>

                </div>

            </Grid>
        </>
    )

}