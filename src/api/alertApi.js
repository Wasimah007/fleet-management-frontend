import api from './api';

export const alertApi = {
  getAllAlerts: async () => {
    const response = await api.get('/alerts/');
    return response.data;
  },

  getActiveAlerts: async () => {
    const response = await api.get('/alerts/active');
    return response.data;
  },

  getAlertsBySeverity: async (severity) => {
    const response = await api.get(`/alerts/severity/${severity}`);
    return response.data;
  },
};

export const telemetryApi = {
  getAllTelemetry: async () => {
    const response = await api.get('/telemetry/');
    return response.data;
  },

  getVehicleTelemetry: async (id) => {
    const response = await api.get(`/telemetry/vehicle/${id}`);
    return response.data;
  },

  getLiveMapData: async () => {
    const response = await api.get('/telemetry/live-map');
    return response.data;
  },
};
