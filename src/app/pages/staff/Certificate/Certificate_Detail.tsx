import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Enrollment_type } from "../../../interfaces/enrollment";
import { ArrowLeft, Award, BookOpen, CalendarDays, CircleCheckBig, Download, Share2 } from "lucide-react";
import Grid from "../../../components/ui_2nd/Grid";


export default function Certificate_Detail() {


    // #region 1) --> useState

        // router
        const navigate = useNavigate();
        const location = useLocation();

        // data
        const [enrollment] = useState<Enrollment_type | null>(location.state?.enrollment || null);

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

        const handleDownload = () => {
            // prints only the certificate (see print: classes below) -> user can "Save as PDF"
            window.print();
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
        <div className="min-h-screen p-4 md:p-0">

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
                    <button onClick={handleDownload} className="cursor-pointer inline-flex items-center gap-2 rounded-lg border-2 border-blue-800 bg-blue-800 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-blue-900">
                        <Download size={16} />
                        <span className="hidden sm:inline">Download</span>
                    </button>
                </div>
            </div>

            <Grid className="p-10">

                {/* Banner */}
                <div className="p-3 print:hidden">
                    <section className="flex items-center justify-between gap-4 rounded-xl border-2 border-emerald-500 bg-gradient-to-r from-emerald-200 via-emerald-100 to-emerald-200 px-5 py-4 shadow-sm sm:px-6">

                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl">
                                <CircleCheckBig className="h-12 w-12 text-emerald-700" />
                            </div>

                            <div>
                                <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                                    Congratulations! 🎉
                                </h2>
                                <p className="mt-1 text-xs text-slate-800 sm:text-sm">
                                    You have successfully completed <span className="text-emerald-900 font-bold">{courseTitle}</span> and earned your certificate.
                                </p>
                            </div>
                        </div>

                    </section>
                </div>

                {/* Certificate */}
                <div className="p-3 print:p-0">
                    <article className="overflow-hidden rounded-2xl border-4 border-orange-500 bg-white shadow-2xl print:shadow-none">

                        {/* Top band */}
                        <header className="flex flex-col items-center bg-gradient-to-br from-blue-800 via-blue-900 to-slate-950 px-6 py-8 text-center text-white">
                            <Award className="h-12 w-12 text-orange-400" strokeWidth={2} />
                            <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">Certificate of Completion</h2>
                            <p className="mt-2 text-sm font-medium text-white sm:text-base">Professional Training Program</p>
                        </header>

                        {/* Body */}
                        <div className="px-6 py-10 text-center sm:px-12">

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
                                    <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-orange-300 bg-gradient-to-br from-blue-800 to-orange-500 shadow-xl">
                                        <Award className="h-11 w-11 text-white" strokeWidth={2} />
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
        </div>
    )

}