import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../api';
import { logout } from './authSlice';

export const fetchSaved = createAsyncThunk('saved/fetch', () => api.saved());
export const addSaved = createAsyncThunk('saved/add', (jobId) => api.save(jobId));
export const removeSaved = createAsyncThunk('saved/remove', (jobId) => api.unsave(jobId));

// The server always answers with the up-to-date list, so every thunk just stores it.
const slice = createSlice({
  name: 'saved',
  initialState: { items: [] },
  reducers: {},
  extraReducers: (builder) => {
    [fetchSaved, addSaved, removeSaved].forEach((t) => builder.addCase(t.fulfilled, (s, { payload }) => { s.items = payload; }));
    builder.addCase(logout, (s) => { s.items = []; });
  },
});
export default slice.reducer;
