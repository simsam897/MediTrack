import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";

// Layouts
import AuthLayout from "../Layout/AuthLayout";
import MainLayout from "../Layout/MainLayout";
import ProtectedRoute from "../Layout/ProtectedRoute";

// Public page
import LandingPage from "../pages/LandingPage";

// Authentication pages
import Signin from "../pages/authPages/Signin";
import ChangePassword from "../pages/authPages/ChangePassword";

// Application pages
import Dashboard from "../pages/Dashboard";
import Patients from "../pages/Patients";
import PatientDetails from "../pages/PatientDetails";
import AddPatient from "../pages/AddPatient";
import EditPatient from "../pages/EditPatient";

import Visits from "../pages/Visits";
import AddVisit from "../pages/AddVisit";
import VisitDetails from "../pages/VisitDetails";
import EditVisit from "../pages/EditVisit";

import Analytics from "../pages/Analytics";
import Reports from "../pages/Reports";

import StaffList from "../pages/staffPages/StaffList";
import CreateStaff from "../pages/staffPages/CreatStaff";
import EditStaff from "../pages/staffPages/EditStaff";
import MyProfile from "../pages/staffPages/MyProfile";

const router = createBrowserRouter([
  // Public routes
  {
    path: "/",
    element: <Outlet />,
    children: [
      {
        index: true,
        element: <LandingPage />,
      },
    ],
  },

  // Authentication routes
  {
    element: <AuthLayout />,
    children: [
      {
        path: "/signin",
        element: <Signin />,
      },
      {
        path: "/change-password",
        element: (
          <ProtectedRoute allowPasswordChange>
            <ChangePassword />
          </ProtectedRoute>
        ),
      },
    ],
  },

  // Protected application routes
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      // My Profile - All roles
      {
        path: "my-profile",
        element: (
          <ProtectedRoute
            allowedRoles={["admin", "doctor", "receptionist", "accountant"]}
          >
            <MyProfile />
          </ProtectedRoute>
        ),
      },

      // Dashboard
      {
        path: "dashboard",
        element: (
          <ProtectedRoute allowedRoles={["admin", "doctor"]}>
            <Dashboard />
          </ProtectedRoute>
        ),
      },

      // Patients
      {
        path: "patients",
        element: (
          <ProtectedRoute allowedRoles={["admin", "doctor"]}>
            <Patients />
          </ProtectedRoute>
        ),
      },
      {
        path: "addpatient",
        element: (
          <ProtectedRoute allowedRoles={["admin", "doctor", "receptionist"]}>
            <AddPatient />
          </ProtectedRoute>
        ),
      },
      {
        path: "patients/:patientId",
        element: (
          <ProtectedRoute allowedRoles={["admin", "doctor"]}>
            <PatientDetails />
          </ProtectedRoute>
        ),
      },
      {
        path: "patients/:patientId/edit",
        element: (
          <ProtectedRoute allowedRoles={["admin", "doctor", "receptionist"]}>
            <EditPatient />
          </ProtectedRoute>
        ),
      },

      // Visits
      {
        path: "visits",
        element: (
          <ProtectedRoute allowedRoles={["admin", "doctor"]}>
            <Visits />
          </ProtectedRoute>
        ),
      },
      {
        path: "visits/add",
        element: (
          <ProtectedRoute allowedRoles={["admin", "doctor"]}>
            <AddVisit />
          </ProtectedRoute>
        ),
      },
      {
        path: "visits/:visitId",
        element: (
          <ProtectedRoute allowedRoles={["admin", "doctor"]}>
            <VisitDetails />
          </ProtectedRoute>
        ),
      },
      {
        path: "visits/:visitId/edit",
        element: (
          <ProtectedRoute allowedRoles={["admin", "doctor"]}>
            <EditVisit />
          </ProtectedRoute>
        ),
      },

      // Analytics
      {
        path: "analytics",
        element: (
          <ProtectedRoute allowedRoles={["admin", "doctor", "accountant"]}>
            <Analytics />
          </ProtectedRoute>
        ),
      },

      // Reports
      {
        path: "reports",
        element: (
          <ProtectedRoute allowedRoles={["admin", "accountant"]}>
            <Reports />
          </ProtectedRoute>
        ),
      },

      // Staff Management - Admin only
      {
        path: "staff/create",
        element: (
          <ProtectedRoute allowedRoles={["admin"]}>
            <CreateStaff />
          </ProtectedRoute>
        ),
      },
      {
        path: "staff",
        element: (
          <ProtectedRoute allowedRoles={["admin"]}>
            <StaffList />
          </ProtectedRoute>
        ),
      },
      {
        path: "staff/:userId/edit",
        element: (
          <ProtectedRoute allowedRoles={["admin"]}>
            <EditStaff />
          </ProtectedRoute>
        ),
      },
    ],
  },

  // Unknown URLs
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);

export default router;
