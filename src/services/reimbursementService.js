import api from "./api";

const reimbursementService = {
  create: async (data) => {
    // data: { title, description, categoryId, items: [...] }
    const response = await api.post("/reimbursement", data);
    return response.data;
  },

  getMyReimbursements: async () => {
    const response = await api.get("/reimbursement/me");
    return response.data.data || [];
  },

  getById: async (id) => {
      const response = await api.get(`/reimbursement/${id}`);
      return response.data.data;
  },
  
  getManagerHistory: async () => {
    const response = await api.get("/reimbursement/manager/history");
    return response.data;
  },

  getPendingApprovals: async () => {
      // Logic to switch endpoint based on role could be handled here or in component
      // But prompt says "Get Manager's Tasks" -> /reimbursement/manager
      // And "Get Finance's Tasks" -> /reimbursement/finance
      // We'll expose both or smart check. For now, let's keep it specific or generic.
      // ManagerApprovalsPage calls this. Let's make it smart or just use manager endpoint for default.
      
      const response = await api.get("/reimbursement/manager");
      return response.data.data || [];
  },
  
  getFinanceApprovals: async () => {
      const response = await api.get("/reimbursement/finance");
      return response.data.data || [];
  },
  
  processApproval: async (id, action, comment) => {
      // action: 0 (Approve), 1 (Reject), 2 (Revise)
      const response = await api.patch(`/reimbursement/${id}`, { action, comment });
      return response.data;
  },

  update: async (id, data) => {
      const response = await api.put(`/reimbursement/${id}`, data);
      return response.data;
  }
};

export default reimbursementService;
