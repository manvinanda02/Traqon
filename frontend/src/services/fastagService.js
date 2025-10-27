import API from './api';

export const getMyFastagLogs = async () => {
  const res = await API.get('/fastag-tracking/my');
  return res.data;
};