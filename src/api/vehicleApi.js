import api from './api';

export const vehicleApi = {
  // Get all vehicles
  getAllVehicles: async () => {
    const response = await api.get('/vehicles/');
    return response.data;
  },

  // Get single vehicle
  getVehicle: async (id) => {
    const response = await api.get(`/vehicles/${id}`);
    return response.data;
  },

  // Get vehicle location
  getVehicleLocation: async (id) => {
    const response = await api.get(`/vehicles/${id}/location`);
    return response.data;
  },

  // Get active vehicles
  getActiveVehicles: async () => {
    const response = await api.get('/vehicles/status/active');
    return response.data;
  },

  // Get idle vehicles
  getIdleVehicles: async () => {
    const response = await api.get('/vehicles/status/idle');
    return response.data;
  },

  // Get insurance expiring
  getInsuranceExpiring: async () => {
    const response = await api.get('/vehicles/expiry/insurance');
    return response.data;
  },

  // Get PUC expiring
  getPUCExpiring: async () => {
    const response = await api.get('/vehicles/expiry/puc');
    return response.data;
  },
};
