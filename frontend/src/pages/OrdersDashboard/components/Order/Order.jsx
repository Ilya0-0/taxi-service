import React from "react";
import styles from "./Order.module.scss";

const Order = ({ data, onAccept }) => {
  const handleClick = () => {
    if (onAccept) {
      onAccept();
    } else {
      console.error("onAccept is not provided");
    }
  };
  console.log(data);
  return (
    <section className={styles.cardContainer}>
      <div className={styles.cardBody}>
        <div className={styles.cardDescription}>
          <div className={styles.descriptionItem}>
            <span className={styles.lable}>Маршрут: </span>
            <span>{data.distance} км</span>
          </div>
          <div className={styles.descriptionItem}>
            <span className={styles.lable}>Откуда: </span>
            <span>{data.addressStart}</span>
          </div>
          <div className={styles.descriptionItem}>
            <span className={styles.lable}>Куда: </span>
            <span>{data.addressFinish}</span>
          </div>
          <div className={styles.descriptionItem}>
            <span className={styles.lable}>Тариф: </span>
            <span>{data.tariffName}</span>
          </div>
        </div>
        <div className={styles.cardBtn}>
          <button className={styles.acceptCardBtn} onClick={handleClick}>
            +{data.price} BYN
          </button>
        </div>
      </div>
    </section>
  );
};

export default Order;
