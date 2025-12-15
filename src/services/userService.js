import api from "./api";

const userService = {
  getMe: async () => {
    // Contract wasn't explicitly shown for /me in the big list, but user requested it.
    // Assuming standard structure.
    const response = await api.get("/user/me");
    return response.data.data; 
  },
  
  getSubordinates: async () => {
      const response = await api.get("/user/subordinates");
      return response.data.data || [];
  },

  getAll: async () => {
      const response = await api.get("/user");
      return response.data.data || [];
  }
};

export default userService;
