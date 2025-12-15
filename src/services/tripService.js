import api from "./api";

const tripService = {
  getAll: async () => {
    const response = await api.get("/trips");
    return response.data.data || [];
  },

  create: async (data) => {
    // data: { title, description, destination, startDate, endDate, participantIds }
    const response = await api.post("/trips", data);
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/trips/${id}`);
    return response.data.data;
  },

  getManagerTrips: async () => {
      const response = await api.get("/trips/manager");
      return response.data.data || [];
  },

  publish: async (id) => {
      const response = await api.post(`/trips/${id}/publish`);
      return response.data;
  },

  cancel: async (id) => {
      const response = await api.put(`/trips/${id}/cancel`);
      return response.data;
  }
};

export default tripService;
