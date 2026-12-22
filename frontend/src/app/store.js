import { configureStore } from "@reduxjs/toolkit";
import patientReducer from "../features/patients/PatientSlice";
import visitReducer from "../features/visits/visitSlice";
import dashboardReducer from "../features/dashboard/dashboardSlice";
import analyticsReducer from "../features/analytics/analyticsSlice";
import reportsReducer from "../features/reports/reportsSlice";
import authReducer from "../features/auth/authSlice";

export const store = configureStore({
  reducer: {
    patients: patientReducer,
    visits: visitReducer,
    dashboard: dashboardReducer,
    analytics: analyticsReducer,
    reports: reportsReducer,
    auth: authReducer,
  },
});
