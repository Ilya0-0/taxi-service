import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "./components/Layout/AdminLayout";
import {
  UserCog,
  TrendingUpDown,
  Feather,
  Mails,
  ChartNoAxesCombined,
} from "lucide-react";

import UsersPage from "./pages/UsersPage/UsersPage";
import TariffsPage from "./pages/TariffsPage/TariffsPage";
import CommentsPage from "./pages/CommentsPage/CommentsPage";
import PartnersPage from "./pages/PartnersPage/PartnersPage";
import StatsAnaliticsPage from "./pages/StatsAnaliticsPage";

const menuItems = [
  {
    link: "/taxi_okey/admin_panel/users",
    icon: <UserCog size={36} strokeWidth={1.2} />,
    text: "Управление пользователями",
  },
  {
    link: "/taxi_okey/admin_panel/tariffs",
    icon: <TrendingUpDown size={36} strokeWidth={1.2} />,
    text: "Управление тарифом",
  },
  {
    link: "/taxi_okey/admin_panel/comments",
    icon: <Feather size={36} strokeWidth={1.2} />,
    text: "Модерация комментариев",
  },
  {
    link: "/taxi_okey/admin_panel/partners",
    icon: <Mails size={36} strokeWidth={1.2} />,
    text: "Заявки на партнерство",
  },
  {
    link: "/taxi_okey/admin_panel/stats-and-analitics",
    icon: <ChartNoAxesCombined size={36} strokeWidth={1.2} />,
    text: "Статистика и аналитика",
  },
];

const AdminPanelPage = () => {
  return (
    <Routes>
      <Route element={<AdminLayout menuItems={menuItems} />}>
        <Route index element={<Navigate to="users" />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="tariffs" element={<TariffsPage />} />
        <Route path="comments" element={<CommentsPage />} />
        <Route path="partners" element={<PartnersPage />} />
        <Route path="stats-and-analitics" element={<StatsAnaliticsPage />} />
      </Route>
    </Routes>
  );
};

export default AdminPanelPage;
