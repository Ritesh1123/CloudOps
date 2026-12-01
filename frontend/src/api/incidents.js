
import api from "./axios";

// Get all incidents
export const getIncidents = async (params = {}) => {
  const response = await api.get("/incidents", { params });
  return response.data;
};

// Get one incident
export const getIncidentById = async (id) => {
  const response = await api.get(`/incidents/${id}`);
  return response.data;
};

// Create incident
export const createIncident = async (data) => {
  const response = await api.post("/incidents", data);
  return response.data;
};

// Assign incident
export const assignIncident = async (id, data) => {
  const response = await api.patch(
    `/incidents/${id}/assign`,
    data
  );
  return response.data;
};

// Update incident status
export const updateIncidentStatus = async (id, data) => {
  const response = await api.patch(
    `/incidents/${id}/status`,
    data
  );
  return response.data;
};

// Add comment
export const addIncidentComment = async (id, data) => {
  const response = await api.post(
    `/incidents/${id}/comments`,
    data
  );
  return response.data;
};

// Get comments
export const getIncidentComments = async (id) => {
  const response = await api.get(
    `/incidents/${id}/comments`
  );
  return response.data;
};

// Get incident history
export const getIncidentHistory = async (id) => {
  const response = await api.get(
    `/incidents/${id}/history`
  );
  return response.data;
};
