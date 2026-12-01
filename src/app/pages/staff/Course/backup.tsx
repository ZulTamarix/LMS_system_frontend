import { Clock, Users, Leaf, Gift, BadgeCheck, BookOpen, Hash, Tag, AlertCircle, MapPin, Monitor, Sparkles, ArrowRight, Wifi, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Course_type } from "../../../interfaces/course";


import Grid from "../../../components/ui_2nd/Grid";
import Form from "../../../components/ui_2nd/Form";
import Searchbar from "../../../components/ui_2nd/Searchbar";
import SplitPanel from "../../../components/ui_2nd/SplitPanel";

import api, { api_file_newTab } from "../../../api/axios";

export default function Courses() {
  

  // #region 1) --> useState
    
    // searchbar
    const [searchDatabase, setSearchDatabase] = useState('')
    // loading
    const [isLoading, setIsLoading] = useState(false)
    // spinner
    const [spinner, setSpinner] = useState(false)
    // form
    const [formDetail, setForm_detail] = useState(false)  
    const [course, setCourse] = useState<Course_type>();

  // #endregion


  // #region 3) --> method
    // const handleView_detail = () => {

    // }
  
  // #endregion

  // #region 4) --> database

      // fetch course
      const [databaseCourse, setDatabase_course] = useState<Course_type[]>([])
      const fetchData_course = useCallback(() => {
          
          // loading
          setSpinner(true)

          api.get(`/course`, {
            params: {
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


  // #region 5) --> searchbar
      const filteredCourse = databaseCourse.filter((data) => {
          const search = searchDatabase.toLowerCase().trim()

          return (
            data.crs_title.toLowerCase().includes(search) ||
            data.crs_type.toLowerCase().includes(search) ||
            String(data.crs_duration).toLowerCase().includes(search) ||
            String(data.crs_price).toLowerCase().includes(search) ||
            data.crs_status.toLowerCase().includes(search) ||
            data.crs_code.toLowerCase().includes(search) ||
            data.crs_category.toLowerCase().includes(search)
          )
      })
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
    <div className="space-y-6">

      {/* Header */}
      <SplitPanel
          content_1={
              <>
                {/* Searchbar */}
                <Grid>
                    <Searchbar value={searchDatabase} onChange={(e: any) => setSearchDatabase(e.target.value)} placeholder="Search by title, duration, price ...."/>
                </Grid>
              </>
          }
          content_2={
              <>
                {/* ESG banner */}
                <div className="p-3">
                  <section className="flex items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-emerald-50 px-5 py-4 sm:px-6">
                    {/* Left: leaf icon + text */}
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-12 w-12 text-emerald-600"
                          aria-hidden="true"
                        >
                          <path d="M20 4C10 4 5 9 5 15c0 1.5.4 2.8 1 4 1.2.6 2.5 1 4 1 6 0 10-5 10-16Z" />
                          <path d="M4 21c2-5 5-8 9-10" />
                          <path d="M9 14l3 .5M11 11.5l3 .3M13.5 9l2.5.2" />
                        </svg>
                      </div>

                      <div>
                        <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
                          ESG Learning for a Sustainable Future
                        </h2>
                        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                          Build knowledge and drive impact across Environmental, Social, and
                          Governance (ESG) topics.
                        </p>
                      </div>
                    </div>

                    {/* Right: decorative icons */}
                    <div className="hidden shrink-0 items-end gap-3 text-emerald-600 md:flex" aria-hidden="true" >
                      {/* Leaves + sparkle */}
                      <svg viewBox="0 0 48 48" fill="currentColor" className="h-12 w-12">
                        <path d="M6 40c0-9 6-15 14-15 0 9-5 15-14 15Z" />
                        <path d="M22 40c0-12 7-20 18-20 0 12-7 20-18 20Z" />
                        <path d="M12 8l1.2 2.8L16 12l-2.8 1.2L12 16l-1.2-2.8L8 12l2.8-1.2L12 8Z" />
                      </svg>

                      {/* Globe */}
                      <svg
                        viewBox="0 0 48 48"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        className="h-14 w-14"
                      >
                        <circle cx="24" cy="24" r="19" />
                        <ellipse cx="24" cy="24" rx="8" ry="19" />
                        <path d="M5 24h38M8 14h32M8 34h32M24 5v38" />
                      </svg>

                      {/* Governance building */}
                      <svg viewBox="0 0 48 48" fill="currentColor" className="h-12 w-12">
                        <path d="M24 6 6 16v4h36v-4L24 6Z" />
                        <path d="M10 23h5v13h-5zM21.5 23h5v13h-5zM33 23h5v13h-5z" />
                        <path d="M6 39h36v4H6z" />
                      </svg>
                    </div>
                  </section>
                </div>

                {/* Course */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                  {filteredCourse.map((data) => {
                    const style = { icon: <Leaf className="w-6 h-6" />, bg: 'bg-green-100', color: 'text-green-700' }
                    const completion = 0; // TODO: replace with data.completion when available
                    const learners = 0;   // TODO: replace with data.enrolled when available

                    return (
                      <div key={data.id} className="bg-white border border-gray-400 rounded-xl p-5 hover:shadow-md transition-shadow flex flex-col">
                        {/* Top row: Free/Paid badge + status */}
                        <div className="flex items-start justify-between mb-4">
                          <span
                            className={`text-xs font-semibold px-2.5 py-1 rounded text-white ${
                              data.crs_isPaid == 0 ? 'bg-green-700' : 'bg-orange-500'
                            }`}
                          >
                            {data.crs_isPaid == 0 ? 'FREE' : 'PAID'}
                          </span>
                          <span
                            className={`text-xs px-2.5 py-1 rounded capitalize ${
                              data.crs_status === 'active'
                                ? 'bg-green-50 text-green-700'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {data.crs_status}
                          </span>
                        </div>

                        {/* Icon + title + code/category */}
                        <div className="flex items-start gap-4 mb-4">
                          <div className={`shrink-0 w-16 h-16 rounded-full flex items-center justify-center ${style.bg} ${style.color}`}>
                            {style.icon}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-semibold text-gray-900 leading-snug mb-2">
                              {data.crs_title}
                            </h3>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-medium">
                                {data.crs_code}
                              </span>
                              <span className="text-gray-500">{data.crs_category}</span>
                            </div>
                          </div>
                        </div>

                        {/* Duration + learners */}
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-4 h-4" />
                            <span>{data.crs_duration} mins</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Users className="w-4 h-4" />
                            <span>{learners} learners</span>
                          </div>
                        </div>

                        {/* Completion */}
                        {/* <div className="mb-4">
                          <div className="flex items-center justify-between text-sm mb-1.5">
                            <span className="text-gray-600">Completion</span>
                            <span className="font-semibold text-gray-900">{completion}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div
                              className="bg-[#1e3a8a] h-1.5 rounded-full transition-all"
                              style={{ width: `${completion}%` }}
                            />
                          </div>
                        </div> */}

                        {/* Footer: differs for free vs paid */}
                        <div className="mt-auto">
                          {data.crs_isPaid == 0 ? (
                            <div className="space-y-2">
                              <button
                                className="w-full px-4 py-2 border border-slate-400 rounded-lg hover:bg-gray-50 text-sm font-medium cursor-pointer"
                                onClick={() => { setCourse(data); setForm_detail(true) }}
                              >
                                View Details
                              </button>
                              <div className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-green-100 text-green-700 text-sm font-medium">
                                <Gift className="w-4 h-4" />
                                Free Course
                              </div>
                            </div>
                          ) : (
                            <div>
                              <p className="text-orange-600 font-bold text-lg mb-2">
                                RM {Number(data.crs_price).toFixed(2)}
                              </p>
                              <button
                                className="w-full px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors cursor-pointer"
                                onClick={() => { setCourse(data); setForm_detail(true) }}
                              >
                                Enroll Now
                              </button>
                              <div className="flex items-center gap-2 text-xs text-gray-500 mt-3">
                                {/* <Lock className="w-3.5 h-3.5" /> */}
                                <span>Premium Course</span>
                                <span>•</span>
                                <span>Lifetime Access</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
    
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

                        {/* RIGHT: enrollment card */}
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
                              type="button"
                              disabled={!isActive}
                              // onClick={() => handleEnroll?.(course)}
                              className={`cursor-pointer group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl px-4 py-4 text-sm font-bold text-white shadow-lg shadow-gray-900/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl disabled:translate-y-0 disabled:cursor-not-allowed disabled:text-gray-200 disabled:shadow-none ${isPaid? 'bg-orange-600' : 'bg-teal-600'}`}
                            >
                              {/* shine sweep */}
                              <span className="relative">{isPaid ? "Enroll now" : "Enroll for free"}</span>
                              <ArrowRight className={`relative h-4 w-4 transition-transform ${ isActive? 'group-hover:translate-x-1' : ''} `} />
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
              </>
          }
      />
    </div>
  );
}