import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import API from "../../apiClient/API";

export const createPatient = createAsyncThunk(
  "patients/createPatient",
  async (patientData, thunkAPI) => {
    try {
      const response = await API.post("/patient/create", patientData);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to create patient",
      );
    }
  },
);

export const fetchPatientProfile = createAsyncThunk(
  "patients/fetchPatientProfile",
  async (patientId, thunkAPI) => {
    try {
      const response = await API.get(`/patient/${patientId}/profile`);
      return response.data.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch patient profile",
      );
    }
  },
);

export const fetchPatients = createAsyncThunk(
  "patients/fetchPatients",
  async (_, thunkAPI) => {
    try {
      const response = await API.get("/patient/get-patients");
      return response.data.data.patients;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch patients",
      );
    }
  },
);

export const updatePatient = createAsyncThunk(
  "patients/updatePatient",
  async ({ patientId, patientData }, thunkAPI) => {
    try {
      const response = await API.put(
        `/patient/${patientId}/update`,
        patientData,
      );
      return response.data.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to update patient",
      );
    }
  },
);

export const deletePatient = createAsyncThunk(
  "patients/deletePatient",
  async (patientId, thunkAPI) => {
    try {
      const response = await API.delete(`/patient/${patientId}/delete`);

      return {
        patientId,
        message: response.data.message,
      };
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to delete patient",
      );
    }
  },
);

// Supports common API response shapes.
const getPatientFromResponse = (response) => {
  return (
    response?.data?.patient ||
    response?.data?.data?.patient ||
    response?.data?.data ||
    response?.patient ||
    response?.data ||
    response
  );
};

const initialState = {
  patients: [],
  createPatient: null,
  loading: false,
  error: null,

  fetchLoading: false,
  fetchError: null,

  patientProfile: null,
  profileLoading: false,
  profileError: null,

  updateLoading: false,
  updateError: null,
  updateSuccess: false,

  deleteLoading: false,
  deleteError: null,
  deleteSuccess: false,
};

const patientSlice = createSlice({
  name: "patients",
  initialState,

  reducers: {},

  extraReducers: (builder) => {
    builder
      // CREATE PATIENT
      .addCase(createPatient.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(createPatient.fulfilled, (state, action) => {
        state.loading = false;
        state.createPatient = action.payload;

        const newPatient = getPatientFromResponse(action.payload);

        if (
          newPatient?._id &&
          !state.patients.some((patient) => patient._id === newPatient._id)
        ) {
          state.patients.unshift(newPatient);
        }
      })

      .addCase(createPatient.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // FETCH PATIENTS
      .addCase(fetchPatients.pending, (state) => {
        state.fetchLoading = true;
        state.fetchError = null;
      })

      .addCase(fetchPatients.fulfilled, (state, action) => {
        state.fetchLoading = false;
        state.patients = action.payload;
      })

      .addCase(fetchPatients.rejected, (state, action) => {
        state.fetchLoading = false;
        state.fetchError = action.payload;
      })

      // PATIENT PROFILE
      .addCase(fetchPatientProfile.pending, (state) => {
        state.profileLoading = true;
        state.profileError = null;
        state.patientProfile = null;
      })

      .addCase(fetchPatientProfile.fulfilled, (state, action) => {
        state.profileLoading = false;
        state.patientProfile = action.payload;
      })

      .addCase(fetchPatientProfile.rejected, (state, action) => {
        state.profileLoading = false;
        state.profileError = action.payload;
      })

      // UPDATE PATIENT
      .addCase(updatePatient.pending, (state) => {
        state.updateLoading = true;
        state.updateError = null;
        state.updateSuccess = false;
      })

      .addCase(updatePatient.fulfilled, (state, action) => {
        state.updateLoading = false;
        state.updateSuccess = true;

        const updatedPatient = action.payload;

        state.patients = state.patients.map((patient) =>
          patient.patientId === updatedPatient.patientId
            ? updatedPatient
            : patient,
        );

        if (
          state.patientProfile?.patient?.patientId === updatedPatient.patientId
        ) {
          state.patientProfile.patient = updatedPatient;
        }
      })

      .addCase(updatePatient.rejected, (state, action) => {
        state.updateLoading = false;
        state.updateError = action.payload;
        state.updateSuccess = false;
      })

      // DELETE PATIENT
      .addCase(deletePatient.pending, (state) => {
        state.deleteLoading = true;
        state.deleteError = null;
        state.deleteSuccess = false;
      })

      .addCase(deletePatient.fulfilled, (state, action) => {
        state.deleteLoading = false;
        state.deleteSuccess = true;

        const deletedPatientId = action.payload.patientId;

        state.patients = state.patients.filter(
          (patient) => patient.patientId !== deletedPatientId,
        );

        if (state.patientProfile?.patient?.patientId === deletedPatientId) {
          state.patientProfile = null;
        }
      })

      .addCase(deletePatient.rejected, (state, action) => {
        state.deleteLoading = false;
        state.deleteError = action.payload;
        state.deleteSuccess = false;
      });
  },
});

export default patientSlice.reducer;
