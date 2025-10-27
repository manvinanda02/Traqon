import API from './api';

/**
 * Service for interacting with the unified tracking API
 */
export const unifiedTrackingService = {
  /**
   * Get all logs by type
   * @param {string} logType - Type of logs to fetch ('gps', 'sim', 'fastag')
   * @returns {Promise} - Promise with logs data
   */
  getAllLogs: async (logType) => {
    const url = `/unified-tracking/logs${logType ? `?logType=${logType}` : ''}`;
    const response = await API.get(url);
    return response.data;
  },

  /**
   * Get logs for a specific user
   * @param {string} userId - User ID
   * @param {Object} options - Query options
   * @returns {Promise} - Promise with logs data
   */
  getUserLogs: async (userId, options = {}) => {
    const { logType, limit, skip } = options;
    let url = `/unified-tracking/user/${userId}`;
    
    // Add query parameters if provided
    const params = new URLSearchParams();
    if (logType) params.append('logType', logType);
    if (limit) params.append('limit', limit);
    if (skip) params.append('skip', skip);
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    const response = await API.get(url);
    return response.data;
  },
  
  /**
   * Get logs for a specific vehicle
   * @param {string} vehicleId - Vehicle ID
   * @param {Object} options - Query options
   * @returns {Promise} - Promise with logs data
   */
  getVehicleLogs: async (vehicleId, options = {}) => {
    const { logType, limit, skip } = options;
    let url = `/unified-tracking/vehicle/${vehicleId}`;
    
    // Add query parameters if provided
    const params = new URLSearchParams();
    if (logType) params.append('logType', logType);
    if (limit) params.append('limit', limit);
    if (skip) params.append('skip', skip);
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    const response = await API.get(url);
    return response.data;
  },
  
  /**
   * Get logs for a specific task allocation
   * @param {string} taskId - Task allocation ID
   * @param {Object} options - Query options
   * @returns {Promise} - Promise with logs data
   */
  getTaskLogs: async (taskId, options = {}) => {
    const { logType, limit, skip } = options;
    let url = `/unified-tracking/task/${taskId}`;
    
    // Add query parameters if provided
    const params = new URLSearchParams();
    if (logType) params.append('logType', logType);
    if (limit) params.append('limit', limit);
    if (skip) params.append('skip', skip);
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    const response = await API.get(url);
    return response.data;
  },
  
  /**
   * Create a new log entry
   * @param {Object} logData - Log data
   * @returns {Promise} - Promise with created log
   */
  createLog: async (logData) => {
    const response = await API.post('/unified-tracking/create', logData);
    return response.data;
  },
  
  /**
   * Generate random logs for testing (admin only)
   * @param {number} count - Number of logs to generate
   * @returns {Promise} - Promise with generated logs
   */
  generateRandomLogs: async (count = 1) => {
    const response = await API.post('/unified-tracking/generate-random', { count });
    return response.data;
  },
  
  /**
   * Get dashboard statistics
   * @returns {Promise} - Promise with stats data
   */
  getDashboardStats: async () => {
    const response = await API.get('/unified-tracking/stats');
    return response.data;
  }
};