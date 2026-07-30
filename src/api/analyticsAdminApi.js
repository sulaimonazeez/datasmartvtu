// src/api/analyticsAdminApi.js
import axiosInstance from "./utilities.jsx";

const BASE = "/api/admin/analytics";

export const getRevenueOverview = (params = {}) =>
  axiosInstance.get(`${BASE}/revenue`, { params }).then((r) => r.data);

export const getDailyVolume = (days = 14) =>
  axiosInstance.get(`${BASE}/daily-volume`, { params: { days } }).then((r) => r.data);

export const getActiveUsers = (days = 30) =>
  axiosInstance.get(`${BASE}/active-users`, { params: { days } }).then((r) => r.data);

export const getTopSpenders = (limit = 5) =>
  axiosInstance.get(`${BASE}/top-spenders`, { params: { limit } }).then((r) => r.data);
