import { create } from "zustand";
import PostService from "../API/PostService";

const VALID_ROLES = ["Unverified", "Customer", "Driver", "Administrator"];

const useUserStore = create((set) => ({
  user: {
    id: null,
    fullName: null,
    email: null,
    phone: null,
    roleId: null,
    role: "guest",
  },
  isLoading: false,
  isGuest: true,

  setUser: (userData) => {
    if (!userData) {
      set({
        user: {
          id: null,
          fullName: null,
          email: null,
          phone: null,
          roleId: null,
          role: "guest",
        },
        isGuest: true,
      });
      return;
    }

    const userRole =
      userData.role?.role_name && VALID_ROLES.includes(userData.role.role_name)
        ? userData.role.role_name
        : "guest";

    set({
      user: {
        id: userData.id || null,
        fullName: userData.full_name || null,
        email: userData.email || null,
        phone: userData.phone || null,
        roleId: userData.role_id || null,
        role: userRole,
      },
      isGuest: userRole === "guest",
    });
  },

  updateUser: (userData) =>
    set((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        ...userData,
      },
    })),

  setUserRole: (role) => {
    const newRole = VALID_ROLES.includes(role) ? role : "guest";
    set((state) => ({
      user: {
        ...state.user,
        role: newRole,
      },
      isGuest: newRole === "guest",
    }));
  },

  login: async (credentials) => {
    set({ isLoading: true });

    try {
      const response = await PostService.login(credentials);
      const { token, user } = response;

      localStorage.setItem("accessToken", token);
      const userRole =
        user?.role?.role_name && VALID_ROLES.includes(user.role.role_name)
          ? user.role.role_name
          : "guest";

      set({
        user: {
          id: user.id || null,
          fullName: user.fullName || null,
          email: user.email || null,
          phone: user.phone || null,
          roleId: user.roleId || null,
          role: userRole,
        },
        isGuest: userRole === "guest",
      });
    } catch (error) {
      console.error("Ошибка при входе:", error.message);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  fetchUser: async () => {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      set({
        user: {
          id: null,
          fullName: null,
          email: null,
          phone: null,
          roleId: null,
          role: "guest",
        },
        isGuest: true,
      });
      return;
    }

    set({ isLoading: true });

    try {
      const response = await PostService.getCurrentUser();
      const userRole =
        response?.role?.roleName && VALID_ROLES.includes(response.role.roleName)
          ? response.role.roleName
          : "guest";

      set({
        user: {
          id: response.id || null,
          fullName: response.fullName || null,
          email: response.email || null,
          phone: response.phone || null,
          roleId: response.roleId || null,
          role: userRole,
        },
        isGuest: userRole === "guest",
      });
    } catch (error) {
      console.error("Ошибка при загрузке пользователя:", error.message);
      localStorage.removeItem("accessToken");
      set({
        user: {
          id: null,
          fullName: null,
          email: null,
          phone: null,
          roleId: null,
          role: "guest",
        },
        isGuest: true,
      });
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    try {
      await PostService.logout();
    } catch (error) {
      console.error("Ошибка при выходе:", error.message);
    } finally {
      localStorage.removeItem("accessToken");
      set({
        user: {
          id: null,
          fullName: null,
          email: null,
          phone: null,
          roleId: null,
          role: "guest",
        },
        isGuest: true,
      });
    }
  },
}));

export default useUserStore;
