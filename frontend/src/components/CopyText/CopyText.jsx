import React from "react";
import { Copy } from "lucide-react";
import styles from "./CopyText.module.scss";

const CopyText = ({ textToCopy, className }) => {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch (error) {}
  };

  return (
    <button className={`${className} ${styles.copyBtn}`} onClick={handleCopy}>
      <Copy size={16} />
    </button>
  );
};

export default CopyText;
