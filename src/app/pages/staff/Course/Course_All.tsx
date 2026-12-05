
import { useCallback, useEffect, useState } from "react";
import { AlertCircle, ArrowRight, BadgeCheck, CheckCircle, Clock, Gift, Hash, MapPin, Monitor, ShieldCheck, Sparkles, Tag, TypeIcon, Users, Wifi } from "lucide-react";

import Course from "./Course";
import { Course_type } from "../../../interfaces/course";
import api, {api_file_newTab} from "../../../api/axios";
import Form from "../../../components/ui_2nd/Form";
import Alert from "../../../components/ui_2nd/Alert";
import { User_type } from "../../../interfaces/user";
import { useNavigate } from "react-router";
import PageHeader from "../../../components/ui_2nd/PageHeader";

export default function Course_All() {

    // #region 1) --> useState
      // detect error
      const [isAlert, setIs_alert] = useState(false);
      // loading
      const [isLoading, setIsLoading] = useState(false)
      // navigate
      const navigate = useNavigate();
      // spinner
      const [spinner, setSpinner] = useState(false)
      const [user, ] = useState<User_type | null>(() => {
            return JSON.parse(localStorage.getItem('user') || 'null');
        });
      // form
      const [formDetail, setForm_detail] = useState(false)  
      const [course, setCourse] = useState<Course_type>();
    // #endregion


    // #region 3) --> method

      const handleCreate_enroll = async () => {

        // loading
        setIsLoading(true)

        // CREATE data
        try {
            await api.post(`/enrollment`, 
              {
                erl_usr_id: user?.id,
                erl_crs_id: course?.id,

                version: course?.crs_isPaid == 1 ? 'paid' : 'free',
              }
            );

            setForm_detail(false)
            setIs_alert(false)
            navigate('/staff/courses/my');
        }
        catch(error) {
            console.error('Error:', error); // use only to remove warning on vscode
            // console.error('Response status:', error.response?.data);
        }
        finally {
            setIsLoading(false)
        }
      }

    // #endregion


    // #region 4) --> database

        // fetch course
        const [databaseCourse, setDatabase_course] = useState<Course_type[]>([])
        const fetchData_course = useCallback(() => {

            // loading
            setSpinner(true)

            api.get(`/course`, {
              params: {
                usr_id: user?.id,

                extra: 'all',
                switch: 'staff',
              }
            })
            .then((response) => {
                // console.log('response  = ',response.data.data)
                setDatabase_course(response.data.data);
            })
            .catch((error) => {
                console.error('Error fetching:', error);
            })
            .finally(() => {
              setSpinner(false)
            })
        }, []);

        useEffect(() => {
            fetchData_course()
        }, [])
    //#endregion

    
    // #region 6) --> bullet point
      const isActive = course?.crs_status === "active";
      const isPaid = Boolean(course?.crs_isPaid);
      const isOnline = course?.crs_type === "online";
      const TypeIcon = isOnline ? Monitor : MapPin;

      const bulletPoints = course?.crs_description
                        ?.split("\n")
                        .map((l) => l.trim())
                        .filter(Boolean) ?? [];
    // #endregion


    return (
        <>

          {/* Page header */}
          <PageHeader title="Course" description="Explore available courses and enroll to start learning."/>

          {/* Course */}
          <Course
              courses={databaseCourse}
              spinner={spinner}
              renderAction={(data) => {
                  const isFree = data.crs_isPaid == 0;
                  const isInactive = data.crs_status === "inactive";

                  return (
                      <div className="-mt-5 space-y-3">
                          {/* Enrolled badge, or price for paid courses */}
                          {data.isEnrolled ? (
                              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
                                  <CheckCircle className="h-4 w-4" />
                                  Already enrolled
                              </div>
                          ) : isFree ? (
                              <p className="text-2xl font-bold text-emerald-700">Free</p>
                          ) : (
                              <p className="text-2xl font-bold text-orange-700">
                                  RM {Number(data.crs_price).toFixed(2)}
                              </p>
                          )}

                          {/* Button */}
                              <button
                              onClick={() => {
                                  setCourse(data);
                                  setForm_detail(true);
                              }}
                              title={isInactive ? "This course is currently inactive" : undefined}
                              className={`w-full cursor-pointer rounded-lg px-3 py-2 text-base font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                                  isInactive
                                      ? "border border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200 focus-visible:ring-slate-400"
                                      : isFree
                                          ? "bg-emerald-700 text-white hover:bg-emerald-800 focus-visible:ring-emerald-600"
                                          : "bg-orange-600 text-white hover:bg-orange-700 focus-visible:ring-orange-600"
                              }`}
                          >
                              View Details
                          </button>

                          {/* Meta */}
                          {/* <p className="border-t border-slate-400 pt-3 text-sm text-slate-600">
                              {isFree ? "Free course" : "Premium course"} · Lifetime access
                          </p> */}
                      </div>
                  );
              }}
          />

          {/* Form */} {/* Detail */}
          <Form isOpen={formDetail} onClose={() => setForm_detail(false)} width="max-w-4xl">
              <div className="pb-24 lg:pb-0">

                {/* ═════════ IMAGE ═════════ */}
                <div className="group relative h-64 w-full overflow-hidden rounded-3xl bg-gray-900 shadow-2xl sm:h-96">
                  <img
                    src={`${api_file_newTab}/${course?.crs_thumbnail}`}
                    alt={course?.crs_title}
                    className="h-full w-full object-fill transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "https://placehold.co/1400x700?text=No+Image";
                    }}
                  />

                  {/* Layered overlays */}
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/40 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-transparent to-fuchsia-600/20 mix-blend-overlay" />

                  {/* Title */}
                  <div className="absolute inset-x-0 bottom-0 p-5 pb-16 sm:p-8 sm:pb-20">
                    <h2 className="max-w-3xl text-3xl font-black leading-[1.1] tracking-tight text-white drop-shadow-lg sm:text-5xl">
                      {course?.crs_title}
                    </h2>
                  </div>
                </div>

                {/* ═════════ FLOATING STATS═════════ */}
                <div className="relative z-10 mx-3 -mt-12 sm:mx-8">
                  <div className="grid grid-cols-2 divide-x divide-y divide-gray-100 overflow-hidden rounded-2xl bg-white/95 shadow-xl ring-1 ring-gray-900/5 backdrop-blur-xl sm:grid-cols-4 sm:divide-y-0">
                    {[
                      { icon: Clock, label: "Duration", value: `${course?.crs_duration} minutes`, color: "text-blue-600 bg-blue-50" },
                      { icon: TypeIcon, label: "Format", value: course?.crs_type, color: "text-violet-600 bg-violet-50", capitalize: true },
                      { icon: Tag, label: "Category", value: course?.crs_category, color: "text-amber-600 bg-amber-50" },
                      { icon: Hash, label: "Course code", value: course?.crs_code, color: "text-emerald-600 bg-emerald-50", mono: true },
                    ].map(({ icon: Icon, label, value, color, capitalize, mono }) => (
                      <div key={label} className="flex items-center gap-3 p-4 transition hover:bg-gray-50/80">
                        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
                            {label}
                          </p>
                          <p
                            className={`truncate text-sm font-bold text-gray-900 ${
                              capitalize ? "capitalize" : ""
                            } ${mono ? "font-mono" : ""}`}
                          >
                            {value}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ═════════ BODY ═════════ */}
                <div className="mt-10 grid gap-10 lg:grid-cols-3">

                  {/* LEFT */}
                  <div className="space-y-10 lg:col-span-2">
                    {/* What you'll learn — numbered timeline */}
                    {bulletPoints.length > 0 && (
                      <section className="relative overflow-hidden rounded-3xl bg-slate-100 border border-slate-300 p-6 ring-1 ring-gray-200/70 sm:p-8">
                        {/* decorative blob */}
                        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-blue-200/30 blur-3xl" />

                        <h3 className="relative mb-6 flex items-center gap-2 text-xl font-extrabold text-gray-900">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-blue-500/30">
                            <Sparkles className="h-5 w-5" />
                          </span>
                          What you'll learn
                        </h3>

                        <ol className="relative space-y-4">
                          {/* vertical line */}
                          <span className="absolute bottom-4 left-[19px] top-4 w-px bg-primary" />

                          {bulletPoints.map((point, i) => (
                            <li key={i} className="border border-gray-300 group relative flex items-start gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:ring-blue-200">
                              <span className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-white shadow-md ring-4 ring-white">
                                {i + 1}
                              </span>
                              <p className="pt-2 text-[15px] leading-6 text-gray-700">{point}</p>
                            </li>
                          ))}
                        </ol>
                      </section>
                    )}
                  </div>

                  {/* RIGHT */}
                  <aside className="h-fit overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-gray-900/5 lg:sticky lg:top-4">
                    {/* Price header */}
                    <div
                      className={`relative overflow-hidden px-6 py-7 ${
                        isPaid
                          ? "bg-orange-600"
                          : "bg-teal-600"
                      }`}
                    >
                      {/* decorative circles */}
                      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/20" />
                      <div className="absolute -bottom-10 right-10 h-24 w-24 rounded-full bg-white/20" />

                      <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
                        Course fee
                      </p>
                      <p className="relative mt-2 text-5xl font-black tracking-tight text-white">
                        {isPaid ? (
                          <>
                            <span className="mr-1 align-top text-xl font-bold text-white/80">RM</span>
                            {Number(course?.crs_price).toFixed(2)}
                          </>
                        ) : (
                          "Free"
                        )}
                      </p>
                      {!isPaid && (
                        <span className="relative mt-3 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/30">
                          No payment needed
                        </span>
                      )}
                    </div>

                    <div className="space-y-6 p-6">
                      {/* Summary rows */}
                      <dl className="space-y-4 text-sm">
                        {[
                          { icon: Clock, label: "Duration", value: `${course?.crs_duration} min` },
                          { icon: TypeIcon, label: "Format", value: course?.crs_type, capitalize: true },
                        ].map(({ icon: Icon, label, value, capitalize }) => (
                          <div key={label} className="flex items-center justify-between">
                            <dt className="flex items-center gap-2.5 text-gray-500">
                              <Icon className="h-4 w-4 text-gray-400" /> {label}
                            </dt>
                            <dd className={`font-bold text-gray-900 ${capitalize ? "capitalize" : ""}`}>
                              {value}
                            </dd>
                          </div>
                        ))}
                        <div className="flex items-center justify-between">
                          <dt className="flex items-center gap-2.5 text-gray-500">
                            <BadgeCheck className="h-4 w-4 text-gray-400" /> Availability
                          </dt>
                          <dd
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              isActive ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {isActive ? "Open" : "Closed"}
                          </dd>
                        </div>
                      </dl>

                      {/* CTA */}
                      <button
                          onClick={() => setIs_alert(true)}
                          disabled={!isActive || course?.isEnrolled}
                          className={`cursor-pointer group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl px-4 py-4 text-sm font-bold text-white shadow-lg shadow-gray-900/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl disabled:translate-y-0 disabled:cursor-not-allowed disabled:text-gray-200 disabled:shadow-none ${
                              !isActive
                                ? 'bg-gray-400'
                                : course?.isEnrolled
                                    ? 'bg-gray-400'
                                    : isPaid
                                        ? 'bg-orange-600'
                                        : 'bg-teal-600'
                          }`}
                      >
                          {/* shine sweep */}
                          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full group-disabled:hidden" />

                          {/* label */}
                          <span className="relative text-white">
                              { 
                              !isActive
                                ? 'Currently unavailable'
                                : course?.isEnrolled
                                    ? "Already Enrolled"
                                    : isPaid
                                        ? "Enroll now"
                                        : "Enroll for free"}
                          </span>

                          {/* icon */}
                          {(!course?.isEnrolled && isActive) && (
                              <ArrowRight className={`relative h-4 w-4 transition-transform ${isActive ? 'group-hover:translate-x-1' : ''}`} />
                          )}
                      </button>

                      {!isActive && (
                        <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800 ring-1 ring-amber-200">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          This course is currently unavailable for enrollment.
                        </p>
                      )}

                      {/* Reassurance row, based on course type */}
                      <div className="flex items-center justify-center gap-4 border-t border-gray-100 pt-5 text-xs text-gray-400">
                        <span className="flex items-center gap-1.5">
                          <ShieldCheck className="h-4 w-4" /> Secure enrollment
                        </span>
                        <span className="flex items-center gap-1.5">
                          {isOnline ? <Wifi className="h-4 w-4" /> : <Users className="h-4 w-4" />}
                          {isOnline ? "Learn anywhere" : "In-person sessions"}
                        </span>
                      </div>
                    </div>
                  </aside>
                  
                </div>
                
              </div>
          </Form>

          {/* Confirm payment */}
          <Alert
              open={isAlert}
              title="Confirm Enrollment"
              description="Are you sure you want to enroll in this course? Once confirmed, this course will be added to your My Courses list."
              isLoading={isLoading}
              confirmLabel="Confirm"
              onCancel={() => setIs_alert(false)}
              onConfirm={() => {
                  handleCreate_enroll()
              }}
          />
        </>
    );
}
