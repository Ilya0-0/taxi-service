import React from "react";
import { MapPin } from "lucide-react";
import styles from "./Point.module.scss";

const Point = ({ text, type }) => {
  return (
    <div className={styles.point}>
      <MapPin color={type === "from" ? "#d12525" : "#1d1d1d"} />
      <p>{text}</p>
    </div>
  );
};

export default Point;
