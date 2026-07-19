// src/api/transactionsAdminApi.js
//
// Wrapper around the Transactions admin backend routes. Uses the
// existing axiosInstance (auth header / 401 handling already wired up).

import axiosInstance from "./utilities.jsx";

const ADMIN_BASE = "/api/admin/transactions";

export const getAllTransactions = ({ page = 1, limit = 20, status } = {}) =>
  axiosInstance.get(`${ADMIN_BASE}`, { params: { page, limit, status } }).then((r) => r.data);

export const getTransactionById = (id) =>
  axiosInstance.get(`${ADMIN_BASE}/${id}`).then((r) => r.data);

export const updateTransaction = (id, updates) =>
  axiosInstance.put(`${ADMIN_BASE}/${id}`, updates).then((r) => r.data);
