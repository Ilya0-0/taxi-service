import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://localhost:5000/",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config;

    if (err.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const { data } = await axios.post(
          "http://localhost:5000//auth/refresh",
          {},
          { withCredentials: true },
        );

        localStorage.setItem("accessToken", data.accessToken);

        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshErr) {
        localStorage.removeItem("accessToken");
        window.location.href = "/taxi_okey/auth";
      }
    }
    return Promise.reject(err);
  },
);

export default class PostService {
  static async get(endpoint, config = {}) {
    try {
      const response = await apiClient.get(endpoint, config);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message);
    }
  }

  static async post(endpoint, data, config = {}) {
    try {
      const response = await apiClient.post(endpoint, data, config);

      let token = null;
      if (response.headers.authorization) {
        token = response.headers.authorization.split(" ")[1];
      }

      return { data: response.data, token };
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message);
    }
  }

  static async put(endpoint, data, config = {}) {
    try {
      const response = await apiClient.put(endpoint, data, config);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message);
    }
  }

  static async patch(endpoint, data, config = {}) {
    try {
      const response = await apiClient.patch(endpoint, data, config);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message);
    }
  }

  static async delete(endpoint, config = {}) {
    try {
      const response = await apiClient.delete(endpoint, config);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message);
    }
  }

  // auth
  static async login(data) {
    return this.post("/auth/login", data);
  }

  static async logout() {
    try {
      await this.post("/auth/logout");
    } catch (e) {
    } finally {
      localStorage.removeItem("accessToken");
    }
  }

  static async signup(data) {
    return this.post("/auth/signup", data);
  }

  // user
  static async getCurrentUser() {
    return this.get("/user/me", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async updateUserDetails(data) {
    return this.put("/user", data, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async changePassword(data) {
    return this.put("/user/password", data, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async getAllUsers(page = 1, limit = 10) {
    return this.get(`/user?page=${page}&limit=${limit}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async deleteUser(userId) {
    return this.delete(`/user/${userId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async updateUserRole(userId, roleId) {
    return this.put(
      `/user/${userId}/role`,
      { roleId },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      },
    );
  }

  // comments
  static async createComment(orderId, comment) {
    return this.post(`/comment/${orderId}`, comment, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async getComments() {
    return this.get("/comment", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async deleteComment(id) {
    return this.delete(`/comment/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  // feedbacks
  static async createFeedback(data) {
    return this.post("/feedback", data, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async getFeedbacks(page = 1, limit = 10) {
    return this.get(`/feedback?page=${page}&limit=${limit}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async acceptFeedback(id) {
    return this.put(
      `/feedback/${id}/accept`,
      {},
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      },
    );
  }

  static async deleteFeedback(id) {
    return this.delete(`/feedback/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async pinFeedback(id, pin) {
    return this.patch(
      `/feedback/${id}/pin`,
      { isPinned: pin },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      },
    );
  }

  // orders
  static async getWaitingOrders(page = 1, limit = 5) {
    return this.get(`/order/waiting?page=${page}&limit=${limit}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async createOrder(data) {
    return this.post("/order", data, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async getCurrentOrder() {
    return this.get("/order/current", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async deleteCurrentOrder() {
    return this.delete("/order/current", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async getOrderHistory(page = 1, limit = 5) {
    return this.get(`/order/history?page=${page}&limit=${limit}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async getOrderById(id) {
    return this.get(`/order/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async getUserOrders() {
    return this.get("/order/user", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async acceptOrder(id) {
    return this.patch(
      `/order/${id}/accept`,
      {},
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      },
    );
  }

  static async cancelOrder(id, data) {
    return this.patch(`/order/${id}/cancel`, data, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async completeOrder(id) {
    return this.patch(
      `/order/${id}/complete`,
      {},
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      },
    );
  }

  static async getOrdersRevenueTrend(period) {
    return this.get(`/order/analytics/revenue-trend?days=${period}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async getOrderStatusDistribution() {
    return this.get(`/order/analytics/distribution`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async getOrderStatsByTariffs() {
    return this.get(`/order/analytics/by-tariff`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async getOrderVolumeTrend() {
    return this.get(`/order/analytics/volume-trend`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async getPerformanceTariffs() {
    return this.get(`/order/analytics/tariff-performance`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  // tariffs
  static async createTariff(data) {
    return this.post("/tariff", data, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async getTariffs() {
    return this.get("/tariff", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async updateTariff(id, data) {
    return this.patch(`/tariff/${id}`, data, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }

  static async deleteTariff(id) {
    return this.delete(`/tariff/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  }
}
