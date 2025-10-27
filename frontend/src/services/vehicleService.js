import API from './api';

export const addVehicle = async (vehicleData) => {
  try {
    console.log('Adding vehicle with data:', vehicleData);
    const res = await API.post('/vehicle/add', vehicleData);
    console.log('Add vehicle response:', res.data);
    return res.data;
  } catch (error) {
    console.error('Error adding vehicle:', error.response?.data || error.message);
    throw error;
  }
};

export const getAvailableUsers = async () => {
  try {
    console.log('Fetching available users...');
    const res = await API.get('/vehicle/available-users');
    console.log('Available users response:', res.data);
    return res.data;
  } catch (error) {
    console.error('Error fetching available users:', error.response?.data || error.message);
    throw error;
  }
};

export const getVehicles = async () => {
  try {
    console.log('Fetching vehicles...');
    const res = await API.get('/vehicle');
    console.log('Get vehicles response:', res.data);
    return res.data;
  } catch (error) {
    console.error('Error fetching vehicles:', error.response?.data || error.message);
    throw error;
  }
};

export const updateVehicle = async (id, updatedData) => {
  try {
    console.log('Updating vehicle:', id, 'with data:', updatedData);
    const res = await API.put(`/vehicle/${id}`, updatedData);
    console.log('Update vehicle response:', res.data);
    return res.data;
  } catch (error) {
    console.error('Error updating vehicle:', error.response?.data || error.message);
    throw error;
  }
};

export const deleteVehicle = async (id) => {
  try {
    console.log('Deleting vehicle:', id);
    const res = await API.delete(`/vehicle/${id}`);
    console.log('Delete vehicle response:', res.data);
    return res.data;
  } catch (error) {
    console.error('Error deleting vehicle:', error.response?.data || error.message);
    throw error;
  }
};

export const fetchVehicles = async () => {
  try {
    const response = await API.get('/vehicle');
    const vehicles = response.data.map(vehicle => ({
      ...vehicle,
      owner: vehicle.owner || null,
      vehicle_number: vehicle.vehicle_number,
      type: vehicle.type,
      model: vehicle.model,
      v_status: vehicle.v_status
    }));
    console.log('Transformed vehicles:', vehicles);
    return vehicles;
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    throw error;
  }
};

export const getAssignedVehicle = async (userId) => {
  const res = await API.get(`/vehicles/assigned/${userId}`);
  return res.data;
};
