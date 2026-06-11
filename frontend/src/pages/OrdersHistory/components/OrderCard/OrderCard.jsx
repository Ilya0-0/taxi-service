import React from "react";
import styles from "./OrderCard.module.scss";
import { useUserRoles } from "hooks/useUserRoles";
import Point from "components/Point/Point";

const OrderCard = ({ order }) => {
  const role = useUserRoles();
  return (
    <div className={styles.orderCard}>
      <div className={styles.orderHeader}>
        <span>{order.date}</span>

        {order.status === "canceled" ? (
          <span className={styles.canceled}>Отменён</span>
        ) : (
          <span
            className={`${role === "Driver" ? styles.priceForDriver : ""} ${
              styles.price
            }`}
          >
            {(role === "Driver" ? "+" : "") + order.price}BYN
          </span>
        )}
      </div>
      <div className={styles.orderBody}>
        <div className={styles.pointsContainer}>
          <Point text={order.from} type="from" />
          <Point text={order.to} type="to" />
        </div>
        {order.status === "canceled" ? (
          <div className={styles.comment}>
            <div className={styles.commentHeader}>Причина отмены</div>
            <div className={styles.commentText}>
              {order.cancellationReason
                ? order.cancellationReason
                : "Причина не указана"}
            </div>
          </div>
        ) : (
          <div className={styles.comment}>
            <div className={styles.commentHeader}>Отзыв о поездке</div>
            <div className={styles.commentText}>{order.comment}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderCard;
