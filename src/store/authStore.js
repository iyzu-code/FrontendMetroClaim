import { create } from 'zustand';
import api from '@/services/api'; // Ensure this path is correct
// If you are using jwt-decode, you need to install it: npm install jwt-decode
// For now, I'll assume simple storage or I should install jwt-decode.
// I will just store the user object if returned, or decode manually if needed.
// Prompt said "Decode Token to get User Role & Name".
// I'll add a helper to decode or assume API returns user info.
// Prompt: "Decode Token to get User Role & Name".
// I will check if I can just install jwt-decode.

// Simple base64 decode for now to avoid extra dep if possible, but jwt-decode is safer.
function parseJwt (token) {
    try {
        var base64Url = token.split('.')[1];
        var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        var jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (e) {
        return null;
    }
}

const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const rawData = response.data;
      console.log("Login Response Data:", rawData);

      let tokenCandidate = null;

      // Priority 1: Check standard properties
      if (typeof rawData === 'string') tokenCandidate = rawData;
      else if (rawData?.token) tokenCandidate = rawData.token;
      else if (rawData?.accessToken) tokenCandidate = rawData.accessToken;
      
      // Priority 2: Check ApiResponse wrapper (e.g. { data: "token", success: true })
      else if (rawData?.data) {
          if (typeof rawData.data === 'string') tokenCandidate = rawData.data;
          else if (rawData.data?.token) tokenCandidate = rawData.data.token;
          else if (rawData.data?.accessToken) tokenCandidate = rawData.data.accessToken;
      }

      if (!tokenCandidate) {
          // If still not found, search deeply for any long string that looks like a JWT
          const findJwt = (obj) => {
              if (!obj || typeof obj !== 'object') return null;
              for (const key in obj) {
                  const val = obj[key];
                  if (typeof val === 'string' && val.split('.').length === 3 && val.length > 20) {
                      return val;
                  }
                  if (typeof val === 'object') {
                      const deep = findJwt(val);
                      if (deep) return deep;
                  }
              }
              return null;
          };
          tokenCandidate = findJwt(rawData);
      }

      if (!tokenCandidate) {
           alert("API Response Format Unknown:\n" + JSON.stringify(rawData, null, 2));
           throw new Error("Token not found in response");
      }

      // Cleanup (remove Bearer prefix if present)
      if (tokenCandidate.startsWith("Bearer ")) {
          tokenCandidate = tokenCandidate.replace("Bearer ", "").trim();
      }

      const token = tokenCandidate;
      localStorage.setItem('token', token);
      
      const decoded = parseJwt(token);
      if (!decoded) {
          alert("Failed to decode token:\n" + token);
          throw new Error("Failed to decode token");
      }
      
      // Map claims to user object. 
      // Common claims: "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name" -> name
      // "http://schemas.microsoft.com/ws/2008/06/identity/claims/role" -> role
      
      const user = {
        name: decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] || decoded.name || decoded.sub || "User",
        role: decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || decoded.role || "Employee",
        email: decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"] || decoded.email || "",
        id: decoded.sub || decoded.id // Subject is usually ID
      };

      set({ token, user, isAuthenticated: true });
      return true;
    } catch (error) {
      console.error("Login failed", error);
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ token: null, user: null, isAuthenticated: false });
  },
  
  // Create a method to init/hydrate user from token on load
  hydrate: () => {
     const token = localStorage.getItem('token');
     if(token) {
        const decoded = parseJwt(token);
        if(decoded) {
            const user = {
                name: decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] || decoded.name || "User",
                role: decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || decoded.role || "Employee",
                email: decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"] || decoded.email || "",
                id: decoded.sub || decoded.id
            };
            set({ token, user, isAuthenticated: true });
        } else {
            // Invalid token
            localStorage.removeItem('token');
            set({ token: null, user: null, isAuthenticated: false });
        }
     }
  }
}));

export default useAuthStore;
