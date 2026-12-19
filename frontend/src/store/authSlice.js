import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api, tokenStore } from '../api';

const readUser = () => { try { return JSON.parse(localStorage.getItem('hw_user')); } catch { return null; } };

export const login = createAsyncThunk('auth/login', (credentials) => api.login(credentials));
export const register = createAsyncThunk('auth/register', async (data) => {
  await api.register(data);
  return api.login({ email: data.email, password: data.password });
});

const slice = createSlice({
  name: 'auth',
  initialState: { token: tokenStore.get(), user: readUser(), status: 'idle' },
  reducers: { logout(state) { state.token = null; state.user = null; } },
  extraReducers: (builder) => {
    [login, register].forEach((thunk) => {
      builder
        .addCase(thunk.pending, (s) => { s.status = 'loading'; })
        .addCase(thunk.rejected, (s) => { s.status = 'idle'; })
        .addCase(thunk.fulfilled, (s, { payload }) => { s.status = 'idle'; s.token = payload.token; s.user = payload.user; });
    });
  },
});
export const { logout } = slice.actions;
export default slice.reducer;
