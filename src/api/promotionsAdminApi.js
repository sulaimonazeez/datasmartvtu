// src/api/promotionsAdminApi.js
//
// Wrapper around the Promotions admin backend routes.

import axiosInstance from "./utilities.jsx";

const ADMIN_BASE = "/api/admin/promotions";

export const listPromotions = () =>
  axiosInstance.get(`${ADMIN_BASE}`).then((r) => r.data);

export const createPromotionWithCoupon = (payload) =>
  axiosInstance.post(`${ADMIN_BASE}`, payload).then((r) => r.data);

export const updatePromotion = (id, updates) =>
  axiosInstance.put(`${ADMIN_BASE}/${id}`, updates).then((r) => r.data);

export const updateCoupon = (id, updates) =>
  axiosInstance.put(`${ADMIN_BASE}/coupons/${id}`, updates).then((r) => r.data);
