import React, { forwardRef, useState } from "react";
import styles from "./Input.module.scss";

const Input = forwardRef(
  (
    {
      type = "text",
      label,
      errorMessage,
      inputStyle,
      value,
      onChange,
      id,
      ...props
    },
    ref
  ) => {
    const [isFocus, setIsFocus] = useState(false);

    const handleFocus = () => {
      setIsFocus(true);
    };

    const handleBlur = () => {
      setIsFocus(false);
    };

    const handleOnChange = (e) => {
      if (onChange) {
        onChange(e);
      }
    };

    return (
      <div className="inputContainer">
        <label className={isFocus || value ? "focusedLable" : ""} htmlFor={id}>
          {label}
        </label>
        <input
          {...props}
          ref={ref}
          type={type}
          autoComplete="new-password"
          id={id}
          style={inputStyle}
          value={value || ""}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleOnChange}
        />
        {errorMessage && (
          <span className={styles.errorMessage}>{errorMessage}</span>
        )}
      </div>
    );
  }
);

export default Input;
