import { createBrowserRouter, Navigate } from "react-router";
import AdminLayout from "./layouts/AdminLayout";
import MobileLayout from "./layouts/MobileLayout";
import StaffLayout from "./layouts/StaffLayout";
import Admin_Dashboard from "./pages/admin/Dashboard";
import Users from "./pages/admin/Users";
import Courses from "./pages/admin/Courses";
import RoleBasedAssignment from "./pages/admin/RoleBasedAssignment";
import Assessment from "./pages/admin/Assessment";
import TrainingPassport from "./pages/admin/TrainingPassport";
import Certifications from "./pages/admin/Certifications";
import Reports from "./pages/admin/Reports";
import Entities from "./pages/admin/Entities";
import Settings from "./pages/admin/Settings";
import Login from "./pages/mobile/Login";
import Home from "./pages/mobile/Home";
import CourseDetail from "./pages/mobile/CourseDetail";
import Certificate from "./pages/mobile/Certificate";
import Notifications from "./pages/mobile/Notifications";
import StaffCourseDetail from "./pages/staff/StaffCourseDetail";
import PortalSelector from "./pages/PortalSelector";
import UnifiedLogin from "./pages/UnifiedLogin";
import ProtectedRoute from "./components/ProtectedRoute";

import Staff_Dashboard from "./pages/admin/Dashboard";
import Staff_User from "./pages/staff/User";
import Staff_Courses_All from "./pages/staff/Course/Course_All";
import Staff_Courses_My from "./pages/staff/Course/Course_My";
import Staff_Courses_My_Detail from "./pages/staff/Course/Course_My_Detail";
import Staff_Assessment from "./pages/staff/Assessment/Assessment";
import Staff_Assessment_Question from "./pages/staff/Assessment/Assessment_question";
import Staff_Certificate from "./pages/staff/Certificate/Certificate";
import Staff_Certificate_Detail from "./pages/staff/Certificate/Certificate_Detail";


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
      { path: "users", Component: Users },
      { path: "courses", Component: Courses },
      { path: "assessment", Component: Assessment },
      { path: "role-assignment", Component: RoleBasedAssignment },
      { path: "training-passport", Component: TrainingPassport },
      { path: "certifications", Component: Certifications },
      { path: "reports", Component: Reports },
      { path: "entities", Component: Entities },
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
]);