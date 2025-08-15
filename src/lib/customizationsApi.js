const API_URL = "http://localhost/backend/api/customizations.php"; 

const ApiService = {
  getCustomizations: async () => {
    const res = await fetch(API_URL);
    return res.json();
  },

  createCustomization: async (data) => {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  updateCustomization: async (id, data) => {
    const res = await fetch(`${API_URL}?id_personnalisation=${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  deleteCustomization: async (id) => {
    const res = await fetch(`${API_URL}?id_personnalisation=${id}`, {
      method: "DELETE",
    });
    return res.json();
  },
};

export default ApiService;
