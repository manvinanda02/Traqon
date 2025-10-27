import API from './api';

// Fetch all shipments for a user
export const getUserShipments = async () => {
  const res = await API.get('/allocations/my');
  return res.data;
};

// Update status for a shipment
export const updateShipmentStatus = async (shipmentId, status) => {
  const res = await API.put(`/allocations/${shipmentId}`, { status });
  return res.data;
};