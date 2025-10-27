import API from "./api";

// Fetch all user requests
export const fetchUserRequests = () => API.get("/auth/userRequest/all");

// Approve/Reject a user request
export const updateUserRequestStatus = (id, status) =>
  API.put(`/userRequest/${id}/status`, { status });

// Delete user request
export const deleteUserRequest = (id) => API.delete(`/auth/userRequest/${id}`);

// Fetch all users
export const fetchAllUsers = () => API.get("/auth/users/all");

// Create new user
export const createUser = (userData) => API.post("/auth/users", userData);

// Update user
export const updateUser = (id, userData) => API.put(`/auth/users/${id}`, userData);

// Delete user
export const deleteUser = (id) => API.delete(`/auth/users/${id}`);

// Get single user
export const getUserById = (id) => API.get(`/auth/users/${id}`);

// Update user status
export const updateUserStatus = (userId, u_status) =>
  API.patch(`/users/${userId}/status`, { u_status });