import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { MoveLeft } from "lucide-react";
import styles from "./AdminPanel.module.scss";

const AdminPanel = ({ handleClickCloseBtn, menuItems }) => {
  const location = useLocation();

  return (
    <aside className={`${styles.adminMenu}`}>
      <div className={styles.adminMenuHeader}>
        <h2 className={styles.adminMenuTitle}>Панель управления</h2>
        <MoveLeft
          onClick={handleClickCloseBtn}
          className={`${styles.toggleIcon}`}
        />
      </div>

      <ul className={styles.adminMenuUl}>
        {menuItems.map((item) => (
          <li
            key={item.link}
            className={`${styles.adminMenuLi} ${
              location.pathname === item.link ? styles.active : ""
            }`}
          >
            <NavLink to={item.link} className={styles.navLink}>
              {item.icon}
              <span>{item.text}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default AdminPanel;
