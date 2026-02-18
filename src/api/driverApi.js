import api from './api';

export const driverApi = {
  // Get all drivers
  getAllDrivers: async () => {
    const response = await api.get('/drivers/');
    return response.data;
  },

  // Get single driver
  getDriver: async (id) => {
    const response = await api.get(`/drivers/${id}`);
    return response.data;
  },

  // Get driver behavior score
  getDriverScore: async (id) => {
    const response = await api.get(`/drivers/${id}/score`);
    return response.data;
  },

  // Get excellent drivers
  getExcellentDrivers: async () => {
    const response = await api.get('/drivers/rating/excellent');
    return response.data;
  },

  // Get risky drivers
  getRiskyDrivers: async () => {
    const response = await api.get('/drivers/rating/risky');
    return response.data;
  },

  // Get top drivers (leaderboard)
  getTopDrivers: async () => {
    const response = await api.get('/drivers/leaderboard/top');
    return response.data;
  },

  // Get license expiring
  getLicenseExpiring: async () => {
    const response = await api.get('/drivers/expiry/license');
    return response.data;
  },
};
