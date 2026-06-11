import React, { lazy, Suspense, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import "./SCSS/global.scss";
import Header from "components/Header/Header";
import Footer from "components/Footer/Footer";
import useUserStore from "store/userStore";
import { RolesAuthRoute } from "RolesAuthRoute";

const SignIn = lazy(() => import("./pages/SignIn/SignIn"));
const Registration = lazy(() => import("./pages/Registration/Registration"));
const Auth = lazy(() => import("./pages/Auth/Auth"));
const Partnership = lazy(() => import("./pages/Partnership/Partnership"));
const Profile = lazy(() => import("./pages/Profile/Profile"));
const OrdersHistory = lazy(() => import("./pages/OrdersHistory/OrdersHistory"));
const ConfirmWindow = lazy(() => import("./pages/ConfirmWindow/ConfirmWindow"));
const AdminPanelPage = lazy(() => import("./pages/AdminPanel/AdminPanelPage"));
const MainDashboard = lazy(() => import("./pages/MainDashboard/MainDashboard"));
const OrdersDashboard = lazy(() =>
  import("./pages/OrdersDashboard/OrdersDashboard")
);
const ChangePassword = lazy(() =>
  import("./pages/ChangePassword/ChangePassword")
);

const pages = [
  { path: "/taxi_okey/sign-in", page: <SignIn />, roles: ["guest"] },
  { path: "/taxi_okey/registration", page: <Registration />, roles: ["guest"] },
  { path: "/taxi_okey/auth", page: <Auth />, roles: ["guest"] },
  {
    path: "/taxi_okey/email_confirm",
    page: <ConfirmWindow />,
    roles: ["guest"],
  },

  {
    path: "/taxi_okey/password_changing",
    page: <ChangePassword />,
    roles: ["Unverified", "Customer", "Driver"],
  },

  {
    path: "/taxi_okey/profile",
    page: <Profile />,
    roles: ["Unverified", "Customer", "Driver"],
  },

  {
    path: "/taxi_okey/profile/orders_history",
    page: <OrdersHistory />,
    roles: ["Unverified", "Customer", "Driver"],
  },

  {
    path: "/taxi_okey/partnership",
    page: <Partnership />,
    roles: ["guest", "Unverified", "Customer", "Driver", "Administrator"],
  },

  {
    path: "/taxi_okey/admin_panel/*",
    page: <AdminPanelPage />,
    roles: ["Administrator"],
  },

  {
    path: "/taxi_okey/make_order",
    page: <MainDashboard />,
    roles: ["Unverified", "Customer"],
  },

  {
    path: "/taxi_okey/search_order",
    page: <OrdersDashboard />,
    roles: ["Driver"],
  },
];

function App() {
  const { fetchUser } = useUserStore();
  const location = useLocation();
  const shouldRenderFooter =
    location.pathname !== "/taxi_okey/make_order" &&
    location.pathname !== "/taxi_okey/search_order" &&
    !location.pathname.startsWith("/taxi_okey/admin_panel/");

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return (
    <>
      <Header />
      <Suspense fallback={<div>Загрузка...</div>}>
        <Routes>
          {pages.map(({ path, page, roles }) => (
            <Route
              key={path}
              path={path}
              element={<RolesAuthRoute roles={roles}>{page}</RolesAuthRoute>}
            />
          ))}
          <Route path="*" element={<SignIn />} />
        </Routes>
      </Suspense>
      {shouldRenderFooter && <Footer />}
    </>
  );
}

export default function WrappedApp() {
  return (
    <Router>
      <App />
    </Router>
  );
}
