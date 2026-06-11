import React from "react";
import { UserRound } from "lucide-react";
import styles from "./CurrentOrder.module.scss";
import Point from "components/Point/Point";
import PrimaryButton from "components/PrimaryButton/PrimaryButton";

const CurrentOrder = ({ order, onCancel }) => {
  const orderData = order.order;
  const driverData = order.driver;
  const carData = order.car;

  const handleCancelClick = () => {
    if (onCancel) {
      onCancel();
    }
  };

  return (
    <aside className={`${styles.panel} grid-container`}>
      {driverData && (
        <>
          <div className={styles.driverDataContainer}>
            <div className={styles.avatarAndName}>
              <UserRound
                className={styles.avatar}
                size={100}
                strokeWidth="0.7"
              />
              <p className={styles.driverName}>{driverData.fullName}</p>
            </div>
          </div>
        </>
      )}
      <div className={styles.pointsContainer}>
        <Point text={orderData.addressStart} type="from" />
        <Point text={orderData.addressFinish} type="to" />
      </div>
      {driverData && (
        <>
          <div className={styles.carData}>
            <p className={styles.carNum}>
              <span className={styles.hint}>Номер:</span>
              {carData.number}
            </p>
            <p className={styles.carName}>
              <span className={styles.hint}>Машина:</span>{" "}
              {`${carData.color} ${carData.name}`}
            </p>
          </div>
        </>
      )}

      <div className={styles.flex}>
        <p className={styles.price}>
          <span className={styles.hint}>Цена поездки: </span>
          {orderData.price} BYN
        </p>
        {!driverData && (
          <PrimaryButton text="Отменить" onClick={handleCancelClick} />
        )}
      </div>
    </aside>
  );
};

export default CurrentOrder;
