// src/api/analyticsApi.js
//
// Thin wrapper around the Analytics Dashboard backend routes. Uses the
// existing axiosInstance (auth header / 401 handling already wired up).

import axiosInstance from "./utilities.jsx";

const USER_BASE  = "/api/analytics";
const ADMIN_BASE = "/api/admin/analytics";

// ── User-side ──────────────────────────────────────────────────
export const getMySummary = () =>
  axiosInstance.get(`${USER_BASE}/summary`).then((r) => r.data);

export const getMyMonthlySpending = (months = 6) =>
  axiosInstance.get(`${USER_BASE}/monthly`, { params: { months } }).then((r) => r.data);

// ── Admin-side ─────────────────────────────────────────────────
export const getRevenueOverview = ({ from, to } = {}) =>
  axiosInstance.get(`${ADMIN_BASE}/revenue`, { params: { from, to } }).then((r) => r.data);

export const getDailyVolume = (days = 30) =>
  axiosInstance.get(`${ADMIN_BASE}/daily-volume`, { params: { days } }).then((r) => r.data);

export const getActiveUsers = (days = 30) =>
  axiosInstance.get(`${ADMIN_BASE}/active-users`, { params: { days } }).then((r) => r.data);

export const getTopSpenders = ({ limit = 10, from, to } = {}) =>
  axiosInstance.get(`${ADMIN_BASE}/top-spenders`, { params: { limit, from, to } }).then((r) => r.data);
