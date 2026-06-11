import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { MoveRight } from "lucide-react";
import styles from "./MobAdminPanel.module.scss";

const MobAdminPanel = ({ handleClickCloseBtn, menuItems }) => {
  const location = useLocation();

  return (
    <aside className={`${styles.adminMenu}`}>
      <div className={styles.adminMenuHeader}>
        <MoveRight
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
            </NavLink>
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default MobAdminPanel;
