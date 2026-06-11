import React from "react";
import SecondButton from "components/SecondButton/SecondButton";
import CopyText from "components/CopyText/CopyText";
import styles from "./Comment.module.scss";

const Comment = ({ comment, onDelete }) => {
  const { order, textComment } = comment;

  const customer = order?.customer;
  const driver = order?.driver;

  return (
    <div className={styles.commentContainer}>
      <div className={styles.comment}>
        <div className={styles.commentBody}>
          <div className={styles.commentData}>
            <div className={styles.commentUser}>
              <h5>Водитель:</h5>
              {driver ? (
                <div className={styles.contactInfo}>
                  <p>{driver.email}</p>
                  <CopyText
                    className={styles.copyBtn}
                    textToCopy={driver.email}
                  />
                </div>
              ) : (
                <p className={styles.empty}>Не назначен</p>
              )}
            </div>

            <div className={styles.commentUser}>
              <h5>Клиент:</h5>
              {customer ? (
                <div className={styles.contactInfo}>
                  <p>{customer.email}</p>
                  <CopyText
                    className={styles.copyBtn}
                    textToCopy={customer.email}
                  />
                </div>
              ) : (
                <p className={styles.empty}>Данные отсутствуют</p>
              )}
            </div>
          </div>

          <div className={styles.commentText}>
            <h5>Отзыв о поездке:</h5>
            <p>{textComment?.trim() || "Отзыв отсутствует"}</p>
          </div>
        </div>

        <div className={styles.userDataManagmentBtn}>
          <SecondButton text="Удалить" onClick={onDelete} />
        </div>
      </div>
    </div>
  );
};

export default Comment;
