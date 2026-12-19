import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../api';

export const fetchJobs = createAsyncThunk('jobs/fetch', (params) => api.jobs(params));

const slice = createSlice({
  name: 'jobs',
  initialState: { items: [], total: 0, page: 1, pages: 1, status: 'idle', error: null, requestId: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchJobs.pending, (s, { meta }) => { s.status = 'loading'; s.error = null; s.requestId = meta.requestId; })
      .addCase(fetchJobs.fulfilled, (s, { payload, meta }) => {
        if (meta.requestId !== s.requestId) return; // ignore out-of-date responses
        Object.assign(s, payload, { status: 'succeeded' });
      })
      .addCase(fetchJobs.rejected, (s, { error, meta }) => {
        if (meta.requestId !== s.requestId) return;
        s.status = 'failed'; s.error = error.message;
      });
  },
});
export default slice.reducer;
