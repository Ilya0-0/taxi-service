import React from "react";
import SecondButton from "components/SecondButton/SecondButton";
import CopyText from "components/CopyText/CopyText";
import { Pin, PinOff } from "lucide-react";
import styles from "./Feedback.module.scss";

const Feedback = ({ feedback, onDelete, onAccept, onPin, isProcessing }) => {
  const { pendingCar: car } = feedback;
  return (
    <div className={styles.feedbackContainer}>
      <div className={styles.feedback}>
        <div className={styles.pin}>
          {feedback.isPinned ? (
            <Pin onClick={onPin} />
          ) : (
            <PinOff onClick={onPin} />
          )}
        </div>
        <div className={styles.feedbackBody}>
          <div className={styles.feedbackData}>
            <div className={styles.feedbackUser}>
              <h5>Партнер:</h5>
              <p>
                {feedback.ownerName ? (
                  <>
                    {feedback.ownerName}({car.name} - {car.number})
                  </>
                ) : (
                  <>"Не указано"</>
                )}
              </p>
            </div>
            <div className={styles.feedbackUser}>
              <h5>Email:</h5>
              <div className={styles.contactInfo}>
                <p>{feedback.ownerEmail || "Не указано"}</p>
                <CopyText
                  className={styles.copyBtn}
                  textToCopy={feedback.ownerEmail || ""}
                />
              </div>
            </div>
          </div>
          <div className={styles.feedbackDate}>
            <p>
              {feedback.feedbackDate
                ? new Date(feedback.feedbackDate).toLocaleDateString()
                : "Дата не указана"}
            </p>
          </div>
        </div>
        <div className={styles.feedbackManagmentBtn}>
          <SecondButton
            text={isProcessing ? "Удаление..." : "Удалить"}
            onClick={onDelete}
            disabled={isProcessing}
          />
          <SecondButton
            text={isProcessing ? "Принятие..." : "Принять"}
            onClick={onAccept}
            disabled={isProcessing}
          />
        </div>
      </div>
    </div>
  );
};

export default Feedback;
