
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import API from "../../apiClient/API";

// Download monthly PDF
export const downloadMonthlyReport = createAsyncThunk(
  "reports/downloadMonthlyReport",
  async ({ month, year }, thunkAPI) => {
    try {
      const response = await API.get("/analytics/reports/monthly/pdf", {
        params: { month, year },
        responseType: "blob",
      });

      const file = new Blob([response.data], {
        type: "application/pdf",
      });

      const fileURL = window.URL.createObjectURL(file);
      const link = document.createElement("a");

      link.href = fileURL;
      link.download = `Monthly_Report_${month}_${year}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(fileURL);

      return "Monthly PDF downloaded successfully";
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to download monthly report"
      );
    }
  }
);

// Download yearly PDF
export const downloadYearlyReport = createAsyncThunk(
  "reports/downloadYearlyReport",
  async ({ year }, thunkAPI) => {
    try {
      const response = await API.get("/analytics/reports/yearly/pdf", {
        params: { year },
        responseType: "blob",
      });

      const file = new Blob([response.data], {
        type: "application/pdf",
      });

      const fileURL = window.URL.createObjectURL(file);
      const link = document.createElement("a");

      link.href = fileURL;
      link.download = `Yearly_Report_${year}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(fileURL);

      return "Yearly PDF downloaded successfully";
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to download yearly report"
      );
    }
  }
);

const initialState = {
  loading: false,
  error: null,
  successMessage: null,
};

const reportsSlice = createSlice({
  name: "reports",
  initialState,

  reducers: {
    clearReportStatus: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // Monthly report
      .addCase(downloadMonthlyReport.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(downloadMonthlyReport.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload;
      })
      .addCase(downloadMonthlyReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Yearly report
      .addCase(downloadYearlyReport.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(downloadYearlyReport.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload;
      })
      .addCase(downloadYearlyReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearReportStatus } = reportsSlice.actions;

export default reportsSlice.reducer;
