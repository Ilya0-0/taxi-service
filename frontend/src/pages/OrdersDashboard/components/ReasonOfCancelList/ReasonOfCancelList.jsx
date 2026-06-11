import React, { useState } from "react";
import PostService from "API/PostService";
import styles from "./ReasonOfCancelList.module.scss";
import PrimaryButton from "components/PrimaryButton/PrimaryButton";

const ReasonOfCancelList = ({ onSetReason, orderId }) => {
  const [selectedReason, setSelectedReason] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const cancelReasons = [
    { id: "noPassenger", label: "Пассажир не явился" },
    { id: "passengerCanceledOrder", label: "  Пассажир отменил заказ" },
    { id: "carProblem", label: "Проблемы с автомобилем" },
    { id: "noPassengerCall", label: "  Пассажир не отвечает на звонки" },
    { id: "navigateProblem", label: "Проблемы с навигацией или маршрутом" },
    { id: "roadProblem", label: "Неожиданные дорожные условия или пробки" },
    { id: "urgentCircumstances", label: "Неотложные личные обстоятельства" },
    { id: "technicalProblem", label: "Технические проблемы с приложением" },
    { id: "otherProblem", label: "Другое" },
  ];

  const handleReasonChange = (event) => {
    setSelectedReason(event.target.value);
    setError(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!selectedReason) {
      setError("Пожалуйста, выберите причину отмены");
      return;
    }

    setLoading(true);

    try {
      await PostService.cancelOrder(orderId, { reason: selectedReason });
      onSetReason();
    } catch (err) {
      setError(err.message || "Ошибка при отмене заказа");
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className={`${styles.panel} grid-container`}>
      <h2>Укажите причину</h2>
      <form onSubmit={onSubmit}>
        <div className={styles.reasonContainer}>
          {cancelReasons.map((reason) => (
            <div key={reason.id} className={styles.reasonItem}>
              <input
                type="radio"
                id={reason.id}
                value={reason.label}
                name="cancelReason"
                onChange={handleReasonChange}
              />
              <label htmlFor={reason.id}>{reason.label}</label>
            </div>
          ))}
        </div>

        <PrimaryButton type="submit" text="Сообщить" />
      </form>
    </aside>
  );
};

export default ReasonOfCancelList;
