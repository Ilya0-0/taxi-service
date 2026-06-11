import React from "react";
import styles from "./SecondButton.module.scss";

const SecondButton = ({ text, onClick, className }) => {
  return (
    <button onClick={onClick} className={`${className} secondBtn`}>
      {text}
    </button>
  );
};

export default SecondButton;
