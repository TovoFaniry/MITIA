const API_URL = "http://localhost/backend/api/customers.php"; 

const ApiService = {
  getCustomers: async () => {
    const res = await fetch(API_URL);
    return res.json();
  },

  createCustomer: async (data) => {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  updateCustomer: async (id, data) => {
    const res = await fetch(`${API_URL}?id_client=${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  deleteCustomer: async (id) => {
    const res = await fetch(`${API_URL}?id_client=${id}`, {
      method: "DELETE",
    });
    return res.json();
  },
};

export default ApiService;
