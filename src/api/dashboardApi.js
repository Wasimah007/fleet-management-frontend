import api from './api';

export const dashboardApi = {
  // Get all dashboard KPIs
  getKPIs: async () => {
    const response = await api.get('/dashboard/kpis');
    return response.data;
  },

  // Get vehicle status distribution
  getVehicleStatus: async () => {
    const response = await api.get('/dashboard/vehicle-status');
    return response.data;
  },

  // Get idle trend (last 7 days)
  getIdleTrend: async () => {
    const response = await api.get('/dashboard/idle-trend');
    return response.data;
  },

  // Get fuel trend
  getFuelTrend: async () => {
    const response = await api.get('/dashboard/fuel-trend');
    return response.data;
  },

  // Get driver score distribution
  getDriverScoreDistribution: async () => {
    const response = await api.get('/dashboard/driver-score-distribution');
    return response.data;
  },

  // Get harsh driving trend
  getHarshDrivingTrend: async () => {
    const response = await api.get('/dashboard/harsh-driving-trend');
    return response.data;
  },

  // Get trip distance trend
  getTripDistanceTrend: async () => {
    const response = await api.get('/dashboard/trip-distance-trend');
    return response.data;
  },

  // Get recent alerts
  getRecentAlerts: async () => {
    const response = await api.get('/dashboard/recent-alerts');
    return response.data;
  },
};
