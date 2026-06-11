import React, { Fragment } from "react";
import { Navigate } from "react-router-dom";
import { useUserRoles } from "hooks/useUserRoles";

const GUEST_ACCESSIBLE_PATHS = [
  "/taxi_okey/sign-in",
  "/taxi_okey/registration",
  "/taxi_okey/auth",
  "/taxi_okey/email_confirm",
  "/taxi_okey/partnership",
];

export function RolesAuthRoute({ children, roles }) {
  const userRole = useUserRoles();

  const canAccess = roles.includes(userRole);

  if (
    userRole === "guest" &&
    GUEST_ACCESSIBLE_PATHS.includes(window.location.pathname)
  ) {
    return <Fragment>{children}</Fragment>;
  }

  if (userRole === "guest") {
    return <Navigate to="/taxi_okey/sign-in" />;
  }

  if (canAccess) {
    return <Fragment>{children}</Fragment>;
  }

  if (userRole === "Unverified" || userRole === "Customer") {
    return <Navigate to="/taxi_okey/profile" />;
  }

  if (userRole === "Driver") {
    return <Navigate to="/taxi_okey/search_order" />;
  }

  if (userRole === "Administrator") {
    return <Navigate to="/taxi_okey/admin_panel" />;
  }

  return <Navigate to="/taxi_okey/sign-in" />;
}
