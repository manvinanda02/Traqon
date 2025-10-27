import axios from 'axios';

const API_URL = '/api/allocations';

export const getAllocations = async () => {
  try {
    const res = await axios.get(API_URL);
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch allocations');
  }
};

export const createAllocation = async (data) => {
  try {
    const res = await axios.post(API_URL, data);
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to create allocation');
  }
};

export const updateAllocation = async (id, data) => {
  try {
    const res = await axios.put(`${API_URL}/${id}`, data);
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to update allocation');
  }
};

export const deleteAllocation = async (id) => {
  try {
    const res = await axios.delete(`${API_URL}/${id}`);
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to delete allocation');
  }
}; 