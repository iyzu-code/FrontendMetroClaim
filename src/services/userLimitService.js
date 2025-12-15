import api from "./api";

const userLimitService = {
  getMyLimits: async () => {
    const response = await api.get("/user-limit");
    // Contract: { code: 200, data: [...] }
    return response.data.data || []; 
  },

  generateLimit: async (categoryId) => {
    const response = await api.post("/user-limit", { categoryId });
    return response.data; // Returns wrapper { message, code }
  }
};

export default userLimitService;
