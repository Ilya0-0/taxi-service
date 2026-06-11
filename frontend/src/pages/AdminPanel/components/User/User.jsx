import React, { useState } from "react";
import SecondButton from "components/SecondButton/SecondButton";
import { UserRound } from "lucide-react";
import Dropdown from "components/Dropdown/Dropdown";
import CopyText from "components/CopyText/CopyText";
import styles from "./User.module.scss";

const roleOptions = [
  { value: 1, label: "Пользователь" },
  { value: 2, label: "Водитель" },
  { value: 3, label: "Админ" },
  { value: 4, label: "Неверифиц." },
];

const User = ({ user, onDelete, onRoleChange }) => {
  const [selectedRole, setSelectedRole] = useState(user.role.id);
  const [error, setError] = useState(null);

  const handleRoleChange = (newRoleLabel) => {
    const selectedOption = roleOptions.find(
      (option) => option.label === newRoleLabel
    );
    if (selectedOption) {
      setSelectedRole(selectedOption.value);
      if (onRoleChange) {
        onRoleChange(user.id, selectedOption.value);
      }
    }
  };

  return (
    <div className={styles.user}>
      <UserRound className={styles.userAvatar} size={80} strokeWidth="0.7" />
      <div className={styles.userBody}>
        <div className={styles.userData}>
          <div className={styles.userDataItem}>
            <h5>email:</h5>
            <div className={styles.contactInfo}>
              <p>{user.email}</p>
              <CopyText className={styles.copyBtn} textToCopy={user.email} />
            </div>
          </div>
          <div className={styles.userDataItem}>
            <h5>фио:</h5>
            <p>{user.fullName}</p>
          </div>
        </div>
      </div>
      <div className={styles.userDataManagmentBtn}>
        <Dropdown
          defaultValue={
            roleOptions.find((option) => option.value === selectedRole)
              ?.label || roleOptions[0].label
          }
          list={roleOptions}
          onChange={handleRoleChange}
        />
        <SecondButton text="Удалить" onClick={() => onDelete(user.id)} />
      </div>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
};

export default User;
