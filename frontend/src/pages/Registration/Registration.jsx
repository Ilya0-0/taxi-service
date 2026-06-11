import React from "react";
import Banner from "components/Banner/Banner";
import Form from "components/Form/Form";
import carImg from "assets/bannerCar2.png";
import styles from "./Registration.module.scss";

const Registration = () => {
  return (
    <div className="grid-container d-flex justify-content-center">
      <div className={`${styles.container} grid-col-12 sm-grid-col-10`}>
        <div className={`${styles.flex} grid-row justify-content-between`}>
          <div className="grid-col p-0 grid-col-12 xl-grid-col-6">
            <Banner
              imageSrc={carImg}
              bannerStyle={styles.bannerStyle}
              carStyle={`${styles.carStyle} grid-col-6`}
              altText="Mercedes-Benz"
            />
          </div>
          <div className="grid-col grid-col-12 md-grid-col-8 xl-grid-col-5">
            <Form title="Регистрация" hasAccount={false} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Registration;
