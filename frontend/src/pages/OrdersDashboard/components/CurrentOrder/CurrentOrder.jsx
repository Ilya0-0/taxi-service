import React, { useState } from "react";
import PostService from "API/PostService";
import { UserRound } from "lucide-react";
import styles from "./CurrentOrder.module.scss";
import Point from "components/Point/Point";
import PrimaryButton from "components/PrimaryButton/PrimaryButton";
import SecondButton from "components/SecondButton/SecondButton";

const CurrentOrder = ({ order, onComplete, onCancel, onClose }) => {
  const orderData = order.order;
  const customerData = order.customer;

  const handleComplete = () => {
    onComplete(orderData.id);
  };

  const handleCancel = () => {
    onCancel(orderData.id);
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <aside className={`${styles.panel} grid-container`}>
      <div className={styles.customerDataContainer}>
        <div className={styles.avatarAndName}>
          <UserRound className={styles.avatar} size={100} strokeWidth="0.7" />
          <p className={styles.customerName}>{customerData.fullName}</p>
        </div>
      </div>
      <div className={styles.telContainer}>
        <p className={styles.tel}>
          <span className={styles.hint}>Номер водителя: </span>+
          {customerData.phone}
        </p>
      </div>
      <div className={styles.pointsContainer}>
        <Point text={orderData.addressFinish} type="from" />
        <Point text={orderData.addressStart} type="to" />
      </div>

      <div className={styles.flex}>
        <p
          className={`${styles.price} ${
            orderData.orderStatus === "completed" && styles.centeredWithMargin
          }`}
        >
          <span className={styles.hint}>Цена поездки: </span>
          {orderData.price} BYN
        </p>
        {orderData.orderStatus === "in_progress" && (
          <>
            <PrimaryButton text="Завершить поездку" onClick={handleComplete} />
            <SecondButton text="Отменить" onClick={handleCancel} />
          </>
        )}
        {orderData.orderStatus === "completed" && (
          <SecondButton text="Закрыть" onClick={handleClose} />
        )}
      </div>
    </aside>
  );
};

export default CurrentOrder;
