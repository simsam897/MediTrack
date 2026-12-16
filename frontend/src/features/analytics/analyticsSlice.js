import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import API from "../../apiClient/API";

// Fetch monthly analytics
export const fetchMonthlyAnalytics = createAsyncThunk(
  "analytics/fetchMonthlyAnalytics",
  async ({ month, year }, thunkAPI) => {
    try {
      const response = await API.get("/analytics/monthly", {
        params: { month, year },
      });

      return response.data.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch monthly analytics",
      );
    }
  },
);

// Fetch yearly analytics
export const fetchYearlyAnalytics = createAsyncThunk(
  "analytics/fetchYearlyAnalytics",
  async ({ year }, thunkAPI) => {
    try {
      const response = await API.get("/analytics/yearly", {
        params: { year },
      });

      return response.data.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch yearly analytics",
      );
    }
  },
);

const initialState = {
  monthlyData: null,
  yearlyData: null,

  monthlyLoading: false,
  yearlyLoading: false,

  monthlyError: null,
  yearlyError: null,
};

const analyticsSlice = createSlice({
  name: "analytics",
  initialState,
  reducers: {
    clearAnalyticsErrors: (state) => {
      state.monthlyError = null;
      state.yearlyError = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // Monthly analytics
      .addCase(fetchMonthlyAnalytics.pending, (state) => {
        state.monthlyLoading = true;
        state.monthlyError = null;
      })
      .addCase(fetchMonthlyAnalytics.fulfilled, (state, action) => {
        state.monthlyLoading = false;
        state.monthlyData = action.payload;
      })
      .addCase(fetchMonthlyAnalytics.rejected, (state, action) => {
        state.monthlyLoading = false;
        state.monthlyError = action.payload;
      })

      // Yearly analytics
      .addCase(fetchYearlyAnalytics.pending, (state) => {
        state.yearlyLoading = true;
        state.yearlyError = null;
      })
      .addCase(fetchYearlyAnalytics.fulfilled, (state, action) => {
        state.yearlyLoading = false;
        state.yearlyData = action.payload;
      })
      .addCase(fetchYearlyAnalytics.rejected, (state, action) => {
        state.yearlyLoading = false;
        state.yearlyError = action.payload;
      });
  },
});

export const { clearAnalyticsErrors } = analyticsSlice.actions;

export default analyticsSlice.reducer;
