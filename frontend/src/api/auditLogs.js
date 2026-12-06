
import api from "./axios";

// Fetch audit logs with pagination
export const getAuditLogs = async (page = 1, pageSize = 20) => {
  const response = await api.get("/audit-logs", {
    params: {
      page,
      page_size: pageSize,
    },
  });

  return response.data;
};

// Fetch a single audit log
export const getAuditLogById = async (auditId) => {
  const response = await api.get(`/audit-logs/${auditId}`);

  return response.data;
};
