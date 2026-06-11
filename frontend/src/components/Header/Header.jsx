import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { useUserRoles } from "hooks/useUserRoles";
import { LogOut } from "lucide-react";
import useUserStore from "store/userStore";

import styles from "./Header.module.scss";
import PostService from "API/PostService";

const links = [
  {
    linkName: "Управление",
    link: "/taxi_okey/admin_panel",
    roles: ["Administrator"],
  },
  {
    linkName: "Заказать поездку",
    link: "/taxi_okey/make_order",
    roles: ["guest", "Unverified", "Customer"],
  },
  {
    linkName: "Найти заказ",
    link: "/taxi_okey/search_order",
    roles: ["Driver"],
  },
  {
    linkName: "Okey",
    link: "/taxi_okey/sign-in",
    roles: ["guest", "Unverified", "Customer", "Driver", "Administrator"],
  },
  {
    linkName: "Партнерство",
    link: "/taxi_okey/partnership",
    roles: ["guest", "Unverified", "Customer", "Driver"],
  },
  {
    linkName: "Вход",
    link: "/taxi_okey/auth",
    roles: ["guest"],
  },
  {
    linkName: "Профиль",
    link: "/taxi_okey/profile",
    roles: ["Unverified", "Customer", "Driver"],
  },
];

const mobLinks = [
  {
    linkName: "Заказать поездку",
    link: "/taxi_okey/make_order",
    roles: ["Unverified", "Customer"],
  },
  {
    linkName: "Найти заказ",
    link: "/taxi_okey/make_order",
    roles: ["Driver"],
  },
  {
    linkName: "Партнерство",
    link: "/taxi_okey/partnership",
    roles: ["guest", "Unverified", "Customer", "Driver"],
  },
  {
    linkName: "Профиль",
    link: "/taxi_okey/profile",
    roles: ["Unverified", "Customer", "Driver"],
  },
  {
    linkName: "История поездок",
    link: "/taxi_okey/profile/orders_history",
    roles: ["Unverified", "Customer", "Driver"],
  },
  {
    linkName: "Админ панель",
    link: "/taxi_okey/admin_panel",
    roles: ["Administrator"],
  },
  {
    linkName: "Вход",
    link: "/taxi_okey/auth",
    roles: ["guest"],
  },
  {
    linkName: "Выход",
    link: "/logout",
    roles: ["Unverified", "Customer", "Driver", "Administrator"],
  },
];

const Header = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const userRole = useUserRoles();
  const { setUserRole } = useUserStore();

  const visibleLinks = links.filter((link) => link.roles.includes(userRole));
  const MobVisibleLinks = mobLinks.filter((link) =>
    link.roles.includes(userRole)
  );
  const logout = () => {
    PostService.logout();
    setUserRole("guest");
    navigate("/taxi_okey/sign-in");
  };

  return (
    <header className={`${styles.header}`}>
      <div className="w-100 grid-row justify-content-center h-100">
        <div className={`${styles.gridContainer} grid-col-10`}>
          <ul className={styles.grid}>
            {visibleLinks.map((link) => (
              <li
                key={link.link}
                className={`${
                  link.linkName === "Okey" &&
                  userRole != "guest" &&
                  userRole != "admin"
                    ? styles.okeyLogo
                    : ""
                } ${styles.link}`}
              >
                <Link to={link.link}>{link.linkName}</Link>
              </li>
            ))}
          </ul>
          {userRole !== "guest" && (
            <button className={styles.logoutBtn} onClick={logout}>
              <LogOut />
            </button>
          )}
        </div>
        <div className={styles.mobNavContainer}>
          <Link
            to="/taxi_okey/sign-in/"
            className={`${isMenuOpen ? "d-none" : ""}`}
          >
            Okey
          </Link>
          <div
            className={`${styles.myNav} ${isMenuOpen ? "d-flex" : "d-none"}`}
          >
            <ul className={styles.grid}>
              {MobVisibleLinks.map((link) => (
                <li key={link.link} className={`${styles.link}`}>
                  {link.linkName === "Выход" ? (
                    <button onClick={logout}>{link.linkName}</button>
                  ) : (
                    <Link to={link.link}>{link.linkName}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <button
            className={`${styles.btnMenu} ${isMenuOpen ? "d-none" : "d-flex"}`}
            id="open-btn"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="48"
              height="48"
              viewBox="0 0 24 20"
              fill="none"
              stroke="#eaeaea"
              strokeWidth="1.4"
              className="lucide lucide-menu"
              id="burger"
            >
              <line x1="4" x2="20" y1="6" y2="6" />
              <line x1="4" x2="20" y1="10" y2="10" />
              <line x1="4" x2="20" y1="14" y2="14" />
            </svg>
          </button>
          <button
            className={`${styles.btnMenu} ${styles.closeBtn} ${
              isMenuOpen ? styles.showCloseBtn : styles.hideCloseBtn
            }`}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="48"
              height="48"
              viewBox="0 0 24 20"
              fill="none"
              stroke="#eaeaea"
              strokeWidth="1.4"
              className="lucide lucide-x"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
