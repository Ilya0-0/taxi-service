import React from "react";
import styles from "./PrimaryButton.module.scss";

const PrimaryButton = ({ onClick, text, ...props }) => {
  const classes = props.className;
  return (
    <button {...props} onClick={onClick} className={`primaryBtn ${classes}`}>
      {text}
    </button>
  );
};

export default PrimaryButton;
