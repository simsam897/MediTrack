import { configureStore } from "@reduxjs/toolkit";
import patientReducer from "../features/patients/PatientSlice";
export const store = configureStore({
  reducer: {
    patients: patientReducer,
  },
});
