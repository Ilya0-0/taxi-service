import React, { useEffect, useState } from "react";
import styles from "./EditableText.module.scss";

const EditableText = ({ label, initialValue, onSave }) => {
  const [value, setValue] = useState(initialValue);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const handleSave = () => {
    onSave(value);
    setIsEditing(false);
  };

  return (
    <div className={styles.container}>
      <div className={styles.editableText}>
        <p>{label}</p>
        {isEditing ? (
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={handleSave}
            autoFocus
          />
        ) : (
          <span className={styles.label} onClick={() => setIsEditing(true)}>
            {value}
          </span>
        )}
      </div>
    </div>
  );
};

export default EditableText;
