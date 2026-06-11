import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import styles from "./Popup.module.scss";
import { MoveRight, X } from "lucide-react";

const Popup = ({ msg, link, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  const handleClose = () => {
    onClose();
    setIsVisible(false);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className={styles.popup}>
      <div className={styles.msgBlock}>{msg}</div>
      <div className={styles.closeLinkContainer}>
        <X onClick={handleClose} />
        {link && (
          <NavLink to={link}>
            <MoveRight size={36} strokeWidth={1.6} />
          </NavLink>
        )}
      </div>
    </div>
  );
};

export default Popup;
