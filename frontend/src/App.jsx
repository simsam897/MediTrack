import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import Patients from "./pages/Patients";
import PatientDetails from "./pages/PatientDetails";
import Visits from "./pages/Visits";
import Analytics from "./pages/Analytics";
import Reports from "./pages/Reports";
import AddPatient from "./pages/AddPatient";
import MainLayout from "./Layout/MainLayout";
import Dashboard from "./pages/Dashboard";
import AddVisit from "./pages/AddVisit";

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: "dashboard",
        element: <Dashboard />,
      },
      {
        path: "patients",
        element: <Patients />,
      },
      {
        path: "patients/add",
        element: <AddPatient />,
      },
      {
        path: "patients/:patientId",
        element: <PatientDetails />,
      },
      {
        path: "visits",
        element: <Visits />,
      },
      {
        path: "visits/add",
        element: <AddVisit />,
      },
      {
        path: "analytics",
        element: <Analytics />,
      },
      {
        path: "reports",
        element: <Reports />,
      },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
