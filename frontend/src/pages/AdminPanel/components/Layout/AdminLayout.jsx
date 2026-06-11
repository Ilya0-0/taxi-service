import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import AdminPanel from "../AdminPanel/AdminPanel";
import MobAdminPanel from "../MobAdminPanel/MobAdminPanel";
import styles from "./AdminLayout.module.scss";

const AdminLayout = ({ menuItems }) => {
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const handleClick = () => {
    setIsPanelOpen(!isPanelOpen);
  };

  return (
    <div className="grid-container p-0 d-flex">
      <div className={`${styles.container} grid-row`}>
        <div className={`${styles.asidePanel} grid-col h-100 p-0`}>
          {isPanelOpen ? (
            <AdminPanel
              handleClickCloseBtn={handleClick}
              menuItems={menuItems}
            />
          ) : (
            <MobAdminPanel
              handleClickCloseBtn={handleClick}
              menuItems={menuItems}
            />
          )}
        </div>

        <div className={`${styles.adminPanel} grid-col h-100 p-0`}>
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
