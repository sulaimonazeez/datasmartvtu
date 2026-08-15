// src/api/usersAdminApi.js
//
// Wrapper around the Users admin backend routes. Uses the existing
// axiosInstance (auth header / 401 handling already wired up).

import axiosInstance from "./utilities.jsx";

const ADMIN_BASE = "/api/admin/users";

export const getAllUsers = ({ page = 1, limit = 20, q } = {}) =>
  axiosInstance.get(`${ADMIN_BASE}`, { params: { page, limit, q } }).then((r) => r.data);

export const getUserById = (id) =>
  axiosInstance.get(`${ADMIN_BASE}/${id}`).then((r) => r.data);

export const adjustBalance = (id, { amount, reason }) =>
  axiosInstance.post(`${ADMIN_BASE}/${id}/balance-adjustment`, { amount, reason }).then((r) => r.data);

export const banUser = (id, reason) =>
  axiosInstance.post(`${ADMIN_BASE}/${id}/ban`, { reason }).then((r) => r.data);

export const unbanUser = (id) =>
  axiosInstance.post(`${ADMIN_BASE}/${id}/unban`).then((r) => r.data);
