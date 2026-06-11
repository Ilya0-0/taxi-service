import React, { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import styles from "./Dropdown.module.scss";

const Dropdown = ({ defaultValue, list, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState(defaultValue);
  const selectRef = useRef(null);

  useEffect(() => {
    setSelectedLabel(defaultValue);
  }, [defaultValue]);

  const handleDropdownClick = () => {
    setIsOpen((prev) => !prev);
    selectRef.current?.focus();
  };

  const handleChange = (e) => {
    const selectedValue = e.target.value;
    const selectedItem = list.find(({ value }) => value === +selectedValue);
    if (selectedItem) {
      setSelectedLabel(selectedItem.label);
      if (onChange) {
        onChange(selectedItem.label);
      }
    }
    setIsOpen(false);
  };

  return (
    <div className={styles.dropdown} onClick={handleDropdownClick}>
      <select
        className={styles.select}
        value={list.find((item) => item.label === selectedLabel)?.value || ""}
        onChange={handleChange}
        ref={selectRef}
      >
        {list.map((item, index) => (
          <option key={index} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ""}`}
      />
    </div>
  );
};

export default Dropdown;
