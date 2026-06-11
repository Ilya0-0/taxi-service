import useUserStore from "store/userStore";

export function useUserRoles() {
  const { user } = useUserStore();
  return user.role;
}
