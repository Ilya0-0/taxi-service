import React from "react";
import Input from "components/Input/Input";
import PrimaryButton from "components/PrimaryButton/PrimaryButton";
import styles from "./ConfirmWindow.module.scss";

const ConfirmWindow = () => {
  return (
    <div className="grid-container d-flex justify-content-center">
      <div
        className={`${styles.container} grid-col grid-col-12 sm-grid-col-8 lg-grid-col-6 xl-grid-col-4`}
      >
        <form className={styles.form} action="">
          <h1 className={styles.form_title}>Подтвердите почту</h1>
          <div className={styles.inputsContainer}>
            <span>Мы выслали код на почту exa****gmail.com</span>
            <Input label="код" />
            <span>Повторно отправить код через 60 сек.</span>
          </div>
          <div className={`${styles.buttonsContainer}`}>
            <PrimaryButton text="Продолжить" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default ConfirmWindow;
