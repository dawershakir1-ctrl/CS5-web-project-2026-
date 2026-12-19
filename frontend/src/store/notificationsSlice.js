import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../api';
import { logout } from './authSlice';

export const fetchUnread = createAsyncThunk('notifications/unread', async () => (await api.unreadCount()).count);

const slice = createSlice({
  name: 'notifications',
  initialState: { unread: 0 },
  reducers: { setUnread(s, { payload }) { s.unread = payload; } },
  extraReducers: (builder) => {
    builder.addCase(fetchUnread.fulfilled, (s, { payload }) => { s.unread = payload; });
    builder.addCase(logout, (s) => { s.unread = 0; });
  },
});
export const { setUnread } = slice.actions;
export default slice.reducer;
