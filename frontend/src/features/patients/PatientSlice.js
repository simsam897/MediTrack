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
        error.response?.data?.message || "failed to create patient",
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
const patientSlice = createSlice({
  name: "patients",
  initialState: {
    patients: [],
    createPatient: null,
    loading: false,
    error: null,
    fetchLoading: false,
    fetchError: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder

      .addCase(createPatient.pending, (state) => {
        ((state.loading = true), (state.error = null));
      })

      .addCase(createPatient.fulfilled, (state, action) => {
        state.loading = false;
        state.createPatient = action.payload;
      })

      .addCase(createPatient.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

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
      });
  },
});

export default patientSlice.reducer;
