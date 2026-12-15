import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import API from "../../apiClient/API";


export const fetchAllVisits = createAsyncThunk(
  "visits/fetchAllVisits",
  async (_, thunkAPI) => {
    try {
      const response = await API.get("visits/get-visits");

      return response.data.visits;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch visits",
      );
    }
  },
);

export const createVisit = createAsyncThunk(
  "visits/createVisit",
  async (visitData, thunkAPI) => {
    try {
      const response = await API.post("/visits/create", visitData);

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to create visit",
      );
    }
  },
);




export const fetchVisitById = createAsyncThunk(
  "visits/fetchVisitById",
  async (visitId, thunkAPI) => {
    try {
      const response = await API.get(`/visits/${visitId}`);

      return response.data.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message ||
          "Failed to fetch visit details"
      );
    }
  }
);



export const updateVisit = createAsyncThunk(
  "visits/updateVisit",
  async ({ visitId, visitData }, thunkAPI) => {
    try {
      const response = await API.patch(
        `/visits/${visitId}/update`,
        visitData
      );

      return response.data.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to update visit"
      );
    }
  }
);


export const deleteVisit = createAsyncThunk(
  "visits/deleteVisit",
  async (visitId, thunkAPI) => {
    try {
      const response = await API.delete(
        `/visits/${visitId}/delete`
      );

      return {
        visitId,
        message: response.data.message,
      };
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to delete visit"
      );
    }
  }
);

const visitSlice = createSlice({
  name: "visits",

  initialState: {
    visits: [],
    fetchLoading: false,
    fetchError: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(fetchAllVisits.pending, (state) => {
        state.fetchLoading = true;
        state.fetchError = null;
      })

      .addCase(fetchAllVisits.fulfilled, (state, action) => {
        state.fetchLoading = false;
        state.visits = action.payload;
      })

      .addCase(fetchAllVisits.rejected, (state, action) => {
        state.fetchLoading = false;
        state.fetchError = action.payload;
      })




.addCase(fetchVisitById.pending, (state) => {
  state.singleVisitLoading = true;
  state.singleVisitError = null;
  state.singleVisit = null;
})
.addCase(fetchVisitById.fulfilled, (state, action) => {
  state.singleVisitLoading = false;
  state.singleVisit = action.payload;
})
.addCase(fetchVisitById.rejected, (state, action) => {
  state.singleVisitLoading = false;
  state.singleVisitError = action.payload;
})



 .addCase(updateVisit.pending, (state) => {
      state.updateLoading = true;
      state.updateError = null;
      state.updateSuccess = false;
    })

    .addCase(updateVisit.fulfilled, (state, action) => {
      state.updateLoading = false;
      state.updateSuccess = true;

      const updatedVisit = action.payload;

      const index = state.visits.findIndex(
        (visit) => visit._id === updatedVisit._id
      );

      if (index !== -1) {
        state.visits[index] = updatedVisit;
      }
    })

    .addCase(updateVisit.rejected, (state, action) => {
      state.updateLoading = false;
      state.updateError = action.payload;
      state.updateSuccess = false;
    })
    .addCase(deleteVisit.pending, (state) => {
      state.deleteLoading = true;
      state.deleteError = null;
      state.deleteSuccess = false;
    })

  
    .addCase(deleteVisit.fulfilled, (state, action) => {
      state.deleteLoading = false;
      state.deleteSuccess = true;

      const { visitId } = action.payload;

      state.visits = state.visits.filter(
        (visit) => visit._id !== visitId
      );
    })

    .addCase(deleteVisit.rejected, (state, action) => {
      state.deleteLoading = false;
      state.deleteError = action.payload;
      state.deleteSuccess = false;
    })

  },
});

export default visitSlice.reducer;
