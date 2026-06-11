import React from "react";
import styles from "./Banner.module.scss";

const Banner = ({ imageSrc, altText, bannerStyle, carStyle }) => {
  return (
    <div className={`${styles.banner} ${bannerStyle}`}>
      <img
        src={imageSrc}
        alt={altText}
        className={`${styles.banner_img} ${carStyle}`}
      />
    </div>
  );
};

export default Banner;
