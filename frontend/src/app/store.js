import { configureStore } from "@reduxjs/toolkit";
import patientReducer from "../features/patients/PatientSlice";
import visitReducer from "../features/visits/visitSlice";
export const store = configureStore({
  reducer: {
    patients: patientReducer,
    visits: visitReducer,
  },
});
