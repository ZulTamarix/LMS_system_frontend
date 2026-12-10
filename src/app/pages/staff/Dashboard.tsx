import { BookOpen, CheckCircle2, Award, TrendingUp, ArrowRight, Leaf, Globe, Users, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { User_type } from "../../interfaces/user";
import { useNavigate } from "react-router";

import api from "../../api/axios";
import PageHeader from "../../components/ui_2nd/PageHeader";
import Grid from "../../components/ui_2nd/Grid";
import KpiCard from "../../components/ui_2nd/Dashboard/KPICard";
import Donut from "../../components/ui_2nd/Dashboard/Donut";
import CardHeader from "../../components/ui_2nd/Dashboard/CardHeader";
import EmptyRow from "../../components/ui_2nd/Dashboard/ExmptyRow";
import { Dashboard_type } from "../../interfaces/dashboard";

// #region helpers
  type CourseState = "completed" | "in_progress" | "not_started";
  
  // 'pending' = enrolled but not started, 'completed' = done, anything else (phase_1, phase_2, ...) = in progress
  const getCourseState = (status: string): CourseState => {
    if (status === "completed") return "completed";
    if (status === "pending") return "not_started";
    return "in_progress";
  };

  // "2026-12-05" -> Date at local midnight (avoids timezone day-shift)
  const parseDate = (value: string) => new Date(`${value.slice(0, 10)}T00:00:00`);

  const daysSince = (value: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((today.getTime() - parseDate(value).getTime()) / 86_400_000);
  };

  const timeAgo = (value: string) => {
    const d = daysSince(value);
    if (d <= 0) return "Today";
    if (d === 1) return "Yesterday";
    if (d < 7) return `${d} days ago`;
    if (d < 30) {
      const w = Math.floor(d / 7);
      return `${w} week${w > 1 ? "s" : ""} ago`;
    }
    if (d < 365) {
      const m = Math.floor(d / 30);
      return `${m} month${m > 1 ? "s" : ""} ago`;
    }
    const y = Math.floor(d / 365);
    return `${y} year${y > 1 ? "s" : ""} ago`;
  };

  const COURSE_BADGE: Record<CourseState, { label: string; badge: string; bar: string }> = {
    completed: {
      label: "Completed",
      badge: "bg-green-50 text-green-700 border-green-200",
      bar: "bg-blue-600",
    },
    in_progress: {
      label: "In Progress",
      badge: "bg-blue-50 text-blue-700 border-blue-200",
      bar: "bg-blue-600",
    },
    not_started: {
      label: "Not Started",
      badge: "bg-orange-50 text-orange-700 border-orange-200",
      bar: "bg-blue-600",
    },
  };

  const COURSE_ICONS: { icon: LucideIcon; tile: string }[] = [
    { icon: Leaf, tile: "bg-green-50 text-green-600" },
    { icon: Globe, tile: "bg-blue-50 text-blue-600" },
    { icon: Users, tile: "bg-purple-50 text-purple-600" },
  ];

  // date-tile colours for the "New Courses" card (cycled)
  const DATE_TILES = [
    { head: "bg-blue-50 text-blue-600", border: "border-blue-100" },
    { head: "bg-orange-50 text-orange-600", border: "border-orange-100" },
    { head: "bg-purple-50 text-purple-600", border: "border-purple-100" },
  ];

// #endregion



export default function Dashboard() {


  // #region 1) --> useState
    // spinner
    const [spinner, setSpinner] = useState(false);
    // user
    const [user] = useState<User_type | null>(() => {
      return JSON.parse(localStorage.getItem("user") || "null");
    });

  // #endregion


  // #region 4) --> database

    // fetch dashboard
    // const [databaseDashboard, setDatabase_dashboard] = useState<DashboardData | null>(null);
    const [databaseDashboard, setDatabase_dashboard] = useState<Dashboard_type>();
    const fetchData_dashboard = useCallback((signal?: AbortSignal) => {
      // loading
      setSpinner(true);

      api
        .get(`/dashboard`, {
          params: {
            usr_id: user?.id,
            switch: "staff",
          },
          signal: signal
        })
        .then((response) => {
          // console.log('data = ',response.data.data)
          setDatabase_dashboard(response.data.data);
        })
        .catch((error) => {
          console.error("Error fetching:", error.response?.data ?? error);
        })
        .finally(() => {
          if (!signal?.aborted) 
              setSpinner(false);
        });
    }, [user?.id]);

    useEffect(() => {
      const controller = new AbortController();
      fetchData_dashboard(controller.signal)
      
      return () => controller.abort();
    }, [fetchData_dashboard]);

  // #endregion


  // #region 5) --> useMemo

    // newest first
    const certificates = useMemo(
      () => 
        (Array.isArray(databaseDashboard?.staff.certificate) ? databaseDashboard.staff.certificate : [])
        .sort((a, b) => b.crt_date_completed.localeCompare(a.crt_date_completed)),

      [databaseDashboard?.staff.certificate]
    );

    const newCourses = useMemo(
      () => 
        (Array.isArray(databaseDashboard?.staff.courseAll) ? databaseDashboard.staff.courseAll : [])
        .sort((a, b) => b.created_date.localeCompare(a.created_date)
      ),

      [databaseDashboard?.staff.courseAll]
    );

    // ids of courses the user is already enrolled in
    const enrolledIds = useMemo(
      () => 
        new Set((Array.isArray(databaseDashboard?.staff.course) ? databaseDashboard.staff.course : []).map(c => c.id)),

      [databaseDashboard?.staff.course]
    );

    const statRows = useMemo(() => {
      const rows = [
        { label: "Completed", value: Number(databaseDashboard?.staff.stat?.stat_completed), color: "#2563eb" },
        { label: "In Progress", value: Number(databaseDashboard?.staff.stat?.stat_pending), color: "#16a34a" },
        { label: "Not Started", value: Number(databaseDashboard?.staff.stat?.stat_notStarted), color: "#f97316" },
        { label: "Not Enrolled", value: Number(databaseDashboard?.staff.stat?.stat_notEnrolled), color: "#cbd5e1" },
      ];
      const total = rows.reduce((sum, r) => sum + r.value, 0);
      return { rows, total };
    }, [databaseDashboard]);

  // #endregion


  return (
    <div className="space-y-4 md:space-y-6">

      {/* Page header */}
      <PageHeader title="Dashboard" description="Welcome back! Here's your learning overview." />

      {/* 1) count_ */}
      <Grid className="lg:grid-cols-4">
        <KpiCard
          icon={BookOpen}
          tile="bg-blue-50 text-blue-600"
          value={databaseDashboard?.staff.count?.count_total || 0}
          label="Enrolled Courses"
          linkText="View all courses"
          path="/staff/courses/my"
        />
        <KpiCard
          icon={CheckCircle2}
          tile="bg-green-50 text-green-600"
          value={databaseDashboard?.staff.count?.count_completed || 0}
          label="Completed Courses"
          linkText="View completed"
          path="/staff/courses/my"
        />
        <KpiCard
          icon={Award}
          tile="bg-orange-50 text-orange-500"
          value={databaseDashboard?.staff.count?.count_certificate || 0}
          label="Certificates Earned"
          linkText="View certificates"
          path="/staff/certificates"
        />
        <KpiCard
          icon={TrendingUp}
          tile="bg-purple-50 text-purple-600"
          value={`${databaseDashboard?.staff.count?.count_average_progress || 0}%`}
          label="Average Progress"
          linkText="View progress"
          path="/staff/courses/my"
        />
      </Grid>

      {/* 2) stat_ + certificate */}
      <Grid className="lg:grid-cols-5">

        {/* My Learning Progress */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm col-span-3">
          <h2 className="text-base font-semibold text-slate-900">My Learning Progress</h2>

          <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
            <Donut
              segments={statRows.rows.map((r) => ({ value: r.value, color: r.color }))}
              centerValue={`${databaseDashboard?.staff.count?.count_average_progress}%`}
              centerLabel="Overall Progress"
            />

            <div className="w-full flex-1">
              <ul className="divide-y divide-slate-100">
                {statRows.rows.map((r) => {
                  const pct = statRows.total ? Math.round((r.value / statRows.total) * 100) : 0;
                  return (
                    <li key={r.label} className="flex items-center gap-3 py-2.5 text-sm">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: r.color }}
                      />
                      <span className="flex-1 text-slate-700">{r.label}</span>
                      <span className="w-6 text-right font-semibold text-slate-900">{r.value}</span>
                      <span className="w-10 text-right text-slate-500">{pct}%</span>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-1 flex items-center justify-between border-t border-slate-300 pt-3 text-sm">
                <span className="text-slate-500">Total Courses</span>
                <span className="font-semibold text-slate-900">{statRows.total}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity (certificates) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm col-span-2">
          <CardHeader title="Certificate" linkText="View All" path="/staff/certificates" />

          <ul className="mt-5 divide-y divide-slate-300">
            {spinner && certificates.length === 0 && (
              <li className="py-3 text-sm text-slate-500">Loading activity…</li>
            )}

            {!spinner && certificates.length === 0 && (
              <EmptyRow>No certificates yet. Complete a course to earn one.</EmptyRow>
            )}

            {certificates.map((c) => (
              <li key={c.id} className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-50 text-purple-600">
                  <Award className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{c.crs_title}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {c.crt_no}
                  </p>
                </div>

                <span className="shrink-0 text-xs text-slate-500">{timeAgo(c.crt_date_completed)}</span>
              </li>
            ))}
          </ul>
        </div>
        
      </Grid>

      {/* 3) course_ + courseAll */}
      <Grid className="lg:grid-cols-5">

        {/* My Courses */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm col-span-3">
          <CardHeader title="My Courses" linkText="View All" path="/staff/courses/my" />

          <ul className="mt-5 space-y-5">
            {spinner && (!Array.isArray(databaseDashboard?.staff.course) || databaseDashboard.staff.course.length === 0) && (

              <li className="text-sm text-slate-500">Loading courses…</li>
            )}

            {!spinner && (!Array.isArray(databaseDashboard?.staff.course) || databaseDashboard.staff.course.length === 0) && (
              <EmptyRow>You haven't enrolled in any courses yet.</EmptyRow>
            )}

            {(Array.isArray(databaseDashboard?.staff.course) ? databaseDashboard.staff.course : []).map((c, i) => {
              const state = getCourseState(c.erl_status);
              const meta = COURSE_BADGE[state];
              const { icon: Icon, tile } = COURSE_ICONS[i % COURSE_ICONS.length];
              const progress = Math.min(100, Math.max(0, Math.round(c.erl_progress || 0)));

              return (
                <li key={c.id} className="flex items-center gap-4">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${tile}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{c.crs_title}</p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full rounded-full ${meta.bar} transition-all`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <span className="w-10 text-right text-sm font-semibold text-slate-900">
                    {progress}%
                  </span>
                  <span
                    className={`w-24 shrink-0 rounded-md border px-2 py-1 text-center text-xs font-medium ${meta.badge}`}
                  >
                    {meta.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* New Courses (replaces "Upcoming Deadlines") */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm col-span-2">
          <CardHeader title="New Courses" linkText="View All" path="/staff/courses/all" />

          <ul className="mt-5 divide-y divide-slate-300">
            {spinner && newCourses.length === 0 && (
              <li className="py-3 text-sm text-slate-500">Loading courses…</li>
            )}

            {!spinner && newCourses.length === 0 && (
              <EmptyRow>No courses available right now.</EmptyRow>
            )}

            {newCourses.map((c, i) => {
              const date = parseDate(c.created_date);
              const tile = DATE_TILES[i % DATE_TILES.length];
              const isEnrolled = enrolledIds.has(c.id);

              return (
                <li key={c.id} className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
                  {/* date tile */}
                  <div className={`w-12 shrink-0 overflow-hidden rounded-lg border border-slate-300 bg-white text-center ${tile.border}`}>
                    <div className={`py-0.5 text-[10px] font-semibold uppercase ${tile.head}`}>
                      {date.toLocaleDateString("en-US", { month: "short" })}
                    </div>
                    <div className="py-1 text-base font-bold text-slate-900">{date.getDate()}</div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{c.crs_title}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {c.category || ''} 
                    </p>
                  </div>

                  <span
                    className={`w-24 shrink-0 rounded-md border px-2 py-1 text-center text-xs font-medium ${
                      isEnrolled
                        ? "border-blue-200 bg-blue-50 text-blue-700"
                        : "border-green-200 bg-green-50 text-green-700"
                    }`}
                  >
                    {isEnrolled ? "Enrolled" : "New"}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

      </Grid>

    </div>
  );
}