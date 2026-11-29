import api from "./axios";

export const getDashboardSummary = async () => {
  const response = await api.get("/dashboard/summary");
  return response.data;
};

export const getRecentChecks = async () => {
  const response = await api.get("/dashboard/recent-checks?limit=10");
  return response.data;
};

export const getDashboardServices = async () => {
  const response = await api.get("/dashboard/services");
  return response.data;
};