import { useCallback, useEffect, useMemo, useState } from "react";
import { User_type } from "../../interfaces/user";

import api from "../../api/axios";
import PageHeader from "../../components/ui_2nd/PageHeader";
import Grid from "../../components/ui_2nd/Grid";
import KpiCard from "../../components/ui_2nd/Dashboard/KPICard";
import { Award, Book, BookOpen, BookOpenCheck, CheckCircle2, CreditCard, User } from "lucide-react";
import LineChart from "../../components/ui_2nd/Dashboard/LineChart";
import { Dashboard_type } from "../../interfaces/dashboard";
import BarChart_Horizontal from "../../components/ui_2nd/Dashboard/BarChart_Horizontal";

// #region helpers
  const num = (v: number | string | undefined | null) => Number(v) || 0;


  // "2026-12-05" -> Date at local midnight (avoids timezone day-shift)
  const parseDate = (value: string) => new Date(`${value.slice(0, 10)}T00:00:00`);

  const daysSince = (value: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((today.getTime() - parseDate(value).getTime()) / 86_400_000);
  };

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
    const [databaseDashboard, setDatabase_dashboard] = useState<Dashboard_type>();
    const fetchData_dashboard = useCallback(() => {
      // loading
      setSpinner(true);

      api
        .get(`/dashboard`, {
          params: {
            switch: "admin",
          },
        })
        .then((response) => {
          console.log('response = ',response.data.data)
          setDatabase_dashboard(response.data.data);
        })
        .catch((error) => {
          console.error("Error fetching:", error.response?.data ?? error);
        })
        .finally(() => {
          setSpinner(false);
        });
    }, [user?.id]);

    useEffect(() => {
      fetchData_dashboard();
    }, [fetchData_dashboard]);

  // #endregion


  return (
    <div className="space-y-4 md:space-y-6">

      {/* Page header */}
      <PageHeader title="Dashboard" description="Welcome back! Here's your dashboard overview." />

      {/* 1) count_ */}
      <Grid className="lg:grid-cols-4">
        <KpiCard
          icon={User}
          tile="bg-blue-50 text-blue-600"
          value={databaseDashboard?.admin.count?.count_user || 0}
          label="Total User"
          linkText="View users"
          path="/admin/users"
        />
        <KpiCard
          icon={BookOpen}
          tile="bg-green-50 text-green-600"
          value={databaseDashboard?.admin.count?.count_course || 0}
          label="Total course"
          linkText="View course"
          path="/admin/course"
        />
        <KpiCard
          icon={BookOpenCheck}
          tile="bg-orange-50 text-orange-500"
          value={databaseDashboard?.admin.count?.count_enrollment || 0}
          label="Total enrollment"
          linkText="View enrollment"
          path="/admin/courses"
        />
        <KpiCard
          icon={CreditCard}
          tile="bg-purple-50 text-purple-600"
          value={databaseDashboard?.admin.count?.count_revenue || 0}
          label="Total revenue"
          linkText="View revenue"
          path="/admin/payments"
        />
      </Grid>

      {/* 2) Revenue + Enrollment */}
      <Grid className="lg:grid-cols-2">
        <div className="col-span-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-5 text-base font-semibold text-slate-900">
            Yearly Revenue
          </h2>

          <LineChart data={databaseDashboard?.admin.chart_revenue || []} x_label="Month" y_label="Total Revenue" />
        </div>
        <div className="col-span-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-5 text-base font-semibold text-slate-900">
            Yearly Enrollment
          </h2>

          <LineChart data={databaseDashboard?.admin.chart_enrollment || []} x_label="Month" y_label="Total Enrollment" />
        </div>
      </Grid>

      {/* 3) Course */}
      <Grid className="lg:grid-cols-3">
        <div className="col-span-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-5 text-base font-semibold text-slate-900">
            Yearly Revenue
          </h2>

          <BarChart_Horizontal data={databaseDashboard?.admin.course || []} x_label="Total Learners" y_label="Courses"/>
          {/* <LineChart data={databaseDashboard?.admin.chart_revenue || []} x_label="Month" y_label="Total Revenue" /> */}
        </div>
      </Grid>

    </div>
  );
}