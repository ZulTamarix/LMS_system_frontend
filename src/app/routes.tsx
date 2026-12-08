import { createBrowserRouter, Navigate } from "react-router";
import AdminLayout from "./layouts/AdminLayout";
import MobileLayout from "./layouts/MobileLayout";
import StaffLayout from "./layouts/StaffLayout";
import Admin_Dashboard from "./pages/admin/Dashboard";
import Settings from "./pages/admin/Settings";
import Login from "./pages/mobile/Login";
import Home from "./pages/mobile/Home";
import CourseDetail from "./pages/mobile/CourseDetail";
import Certificate from "./pages/mobile/Certificate";
import Notifications from "./pages/mobile/Notifications";
import PortalSelector from "./pages/PortalSelector";
import UnifiedLogin from "./pages/UnifiedLogin";
import ProtectedRoute from "./components/ProtectedRoute";

// a. admin
  import Admin_Users from "./pages/admin/Users";
  import Admin_Courses from "./pages/admin/Course/Courses";
  import Admin_Category from "./pages/admin/Course/Category";
  import Admin_Assessment from "./pages/admin/Assessment";
  import Admin_Payment from "./pages/admin/Payment";
  import Admin_Reports from "./pages/admin/Reports";

// b. staff
  import Staff_Dashboard from "./pages/staff/Dashboard";
  import Staff_User from "./pages/staff/User";
  import Staff_Courses_All from "./pages/staff/Course/Course_All";
  import Staff_Courses_My from "./pages/staff/Course/Course_My";
  import Staff_Courses_My_Detail from "./pages/staff/Course/Course_My_Detail";
  import Staff_Assessment from "./pages/staff/Assessment/Assessment";
  import Staff_Assessment_Question from "./pages/staff/Assessment/Assessment_question";
  import Staff_Certificate from "./pages/staff/Certificate/Certificate";
  import Staff_Certificate_Detail from "./pages/staff/Certificate/Certificate_Detail";
  import Staff_Payment from "./pages/staff/Payment/Payment";
  import Staff_Payment_Detail from "./pages/staff/Payment/Payment_Detail";
  import Staff_Reports from "./pages/staff/Reports";


export const router = createBrowserRouter([


  {
    path: "/login",
    Component: UnifiedLogin,
  },
  {
    path: "/admin/login",
    element: <Navigate to="/login" replace />,
  },

  {
    path: "/staff/login",
    element: <Navigate to="/login" replace />,
  },

  // a. admin
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/admin/dashboard" replace /> },
      { path: "dashboard", Component: Admin_Dashboard },
      { path: "users", Component: Admin_Users },
      { path: "courses", Component: Admin_Courses },
      { path: "category", Component: Admin_Category },
      { path: "assessment", Component: Admin_Assessment },
      { path: "payments", Component: Admin_Payment },
      { path: "reports", Component: Admin_Reports },
      { path: "settings", Component: Settings },
    ],
  },

  // b. staff
  {
    path: "/staff",
    element: (
      <ProtectedRoute>
        <StaffLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/staff/dashboard" replace /> },
      { path: "dashboard", Component: Staff_Dashboard },
      { path: "users", Component: Staff_User },
      
      { path: "courses/all", Component: Staff_Courses_All },
      { path: "courses/my",  Component: Staff_Courses_My },
      { path: "courses/my/detail",  Component: Staff_Courses_My_Detail },

      { path: "assessments",  Component: Staff_Assessment },
      { path: "assessments/question",  Component: Staff_Assessment_Question },

      { path: "certificates", Component: Staff_Certificate },
      { path: "certificates/detail", Component: Staff_Certificate_Detail },
      
      { path: "payments", Component: Staff_Payment },
      { path: "payments/detail", Component: Staff_Payment_Detail },
      
      { path: "reports", Component: Staff_Reports },

    ],
  },

  // c. mobile
  {
    path: "/mobile",
    Component: MobileLayout,
    children: [
      { index: true, Component: Login },
      { path: "home", Component: Home },
      { path: "course/:id", Component: CourseDetail },
      { path: "certificate/:id", Component: Certificate },
      { path: "notifications", Component: Notifications },
    ],
  },
  {
    path: "/",
    element: <Navigate to="/login" replace />,
  },
  {
    path: "/portals",
    Component: PortalSelector,
  },
],
  {
    basename: "/LMS/"
  },

);