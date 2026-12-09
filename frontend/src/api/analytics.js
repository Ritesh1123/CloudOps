
import api from "./axios";

// Fetch overall CloudOps analytics summary
export const getAnalyticsSummary = async () => {
  const response = await api.get("/analytics/summary");
  return response.data;
};

// Fetch analytics for all services
export const getAllServicesAnalytics = async () => {
  const response = await api.get("/analytics/services");
  return response.data;
};

// Fetch analytics for one service
export const getServiceAnalytics = async (serviceId) => {
  const response = await api.get(
    `/analytics/services/${serviceId}`
  );

  return response.data;
};
