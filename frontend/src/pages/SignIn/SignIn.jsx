import React from "react";
import Banner from "components/Banner/Banner";
import carImg from "assets/bannerCar.png";
import { MoveRight } from "lucide-react";

import styles from "./SignIn.module.scss";

const SignIn = () => {
  return (
    <div className="grid-container d-flex justify-content-center">
      <div className="grid-col-12 sm-grid-col-10">
        <Banner
          imageSrc={carImg}
          bannerStyle={styles.bannerStyle}
          carStyle={`${styles.carStyle} grid-col-6`}
          altText="Mercedes-Benz"
        />
        <h1 className={`${styles.title}`}>Войдите в приложение</h1>
        <div className="grid-row justify-content-between">
          <div className="grid-col grid-col-12 xl-grid-col-6">
            <a href="/taxi_okey/registration" className={styles.link}>
              <span className={styles.link_title}>Регистрация</span>
              <MoveRight size={64} strokeWidth="1" />
            </a>
          </div>
          <div className="grid-col grid-col-12 xl-grid-col-6">
            <a href="/taxi_okey/auth" className={styles.link}>
              <span className={styles.link_title}>Авторизация</span>
              <MoveRight size={64} strokeWidth="1" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
