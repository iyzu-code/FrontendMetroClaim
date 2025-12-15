import api from "./api";

const categoryService = {
  getAll: async () => {
     try {
         const response = await api.get("/category"); // Fixed URL from /categories to /category
         // Contract: { code: 200, data: [...] }
         return response.data.data || [];
     } catch (e) {
         console.error("Failed to fetch categories", e);
         return [];
     }
  }
};

export default categoryService;
