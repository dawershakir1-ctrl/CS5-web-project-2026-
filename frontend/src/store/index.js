import { configureStore } from '@reduxjs/toolkit';
import auth from './authSlice';
import jobs from './jobsSlice';
import saved from './savedSlice';
import notifications from './notificationsSlice';
import { tokenStore } from '../api';

export const createStore = (preloadedState) => configureStore({ reducer: { auth, jobs, saved, notifications }, preloadedState });
export const store = createStore();

// Keep the session in localStorage in sync with the store.
store.subscribe(() => {
  const { token, user } = store.getState().auth;
  if (token) { tokenStore.set(token); localStorage.setItem('hw_user', JSON.stringify(user)); }
  else { tokenStore.clear(); localStorage.removeItem('hw_user'); }
});
