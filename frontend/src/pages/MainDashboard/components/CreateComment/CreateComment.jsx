import React, { useState, useRef } from "react";
import { UserRound } from "lucide-react";
import styles from "./CreateComment.module.scss";
import Point from "components/Point/Point";
import PrimaryButton from "components/PrimaryButton/PrimaryButton";
import SecondButton from "components/SecondButton/SecondButton";
import Input from "components/Input/Input";
import PostService from "API/PostService";

const CreateComment = ({ order, onClose }) => {
  const orderData = order.order;
  const driverData = order.driver;
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleCommentChange = (e) => {
    setComment(e.target.value);
    setError(null);
  };

  const handleShare = async () => {
    setLoading(true);
    setError(null);
    try {
      await PostService.createComment(orderData.id, { textComment: comment });
      setComment("");
      if (onClose) {
        onClose();
      }
    } catch (err) {
      setError(err.message || "Ошибка при отправке комментария");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    }
  };

  return (
    <aside className={`${styles.panel} grid-container`}>
      <div className={styles.driverDataContainer}>
        <div className={styles.avatarAndName}>
          <UserRound className={styles.avatar} size={100} strokeWidth="0.7" />
          <p className={styles.driverName}>{driverData.fullName}</p>
        </div>
        <div className={styles.driverCredentails}>
          <p className={styles.phone}>
            <span className={styles.hint}>Телефон: </span>+{driverData.phone}
          </p>
          <p className={styles.price}>
            <span className={styles.hint}>Цена поездки: </span>
            {orderData.price} BYN
          </p>
        </div>
      </div>
      <form className={styles.form}>
        <Input
          className={styles.comment}
          label="Как всё прошло?"
          value={comment}
          onChange={handleCommentChange}
          errorMessage={error}
          disabled={loading}
          autoComplete="off"
        />
      </form>

      <div className={styles.flex}>
        <PrimaryButton
          text={loading ? "Отправка..." : "Поделиться"}
          onClick={handleShare}
          disabled={loading || !comment.trim()}
        />
        <SecondButton text="Закрыть" onClick={handleClose} disabled={loading} />
      </div>
    </aside>
  );
};

export default CreateComment;
