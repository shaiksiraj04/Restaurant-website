// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Reservation API Functions
export const createReservation = async (data) => {
  try {
    const response = await fetch(`${API_BASE_URL}/reservations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return await response.json();
  } catch (error) {
    console.error('Error creating reservation:', error);
    return { success: false, message: 'Network error. Please check your connection.' };
  }
};

export const getReservations = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/reservations`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching reservations:', error);
    return { success: false, message: 'Error fetching reservations' };
  }
};

export const getReservation = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/reservations/${id}`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching reservation:', error);
    return { success: false, message: 'Error fetching reservation' };
  }
};

export const updateReservation = async (id, data) => {
  try {
    const response = await fetch(`${API_BASE_URL}/reservations/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return await response.json();
  } catch (error) {
    console.error('Error updating reservation:', error);
    return { success: false, message: 'Error updating reservation' };
  }
};

export const deleteReservation = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/reservations/${id}`, {
      method: 'DELETE',
    });
    return await response.json();
  } catch (error) {
    console.error('Error deleting reservation:', error);
    return { success: false, message: 'Error deleting reservation' };
  }
};

// Crave Request API Functions
export const createCraveRequest = async (data) => {
  try {
    const response = await fetch(`${API_BASE_URL}/crave-requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return await response.json();
  } catch (error) {
    console.error('Error creating crave request:', error);
    return { success: false, message: 'Network error. Please check your connection.' };
  }
};

export const getCraveRequests = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/crave-requests`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching crave requests:', error);
    return { success: false, message: 'Error fetching crave requests' };
  }
};

export const getCraveRequest = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/crave-requests/${id}`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching crave request:', error);
    return { success: false, message: 'Error fetching crave request' };
  }
};

export const updateCraveRequest = async (id, data) => {
  try {
    const response = await fetch(`${API_BASE_URL}/crave-requests/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return await response.json();
  } catch (error) {
    console.error('Error updating crave request:', error);
    return { success: false, message: 'Error updating crave request' };
  }
};

export const deleteCraveRequest = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/crave-requests/${id}`, {
      method: 'DELETE',
    });
    return await response.json();
  } catch (error) {
    console.error('Error deleting crave request:', error);
    return { success: false, message: 'Error deleting crave request' };
  }
};

// Health Check
export const healthCheck = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return await response.json();
  } catch (error) {
    console.error('Error checking server health:', error);
    return { success: false, message: 'Server unreachable' };
  }
};
