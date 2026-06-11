import React, { useState } from "react";
import SecondButton from "components/SecondButton/SecondButton";
import PrimaryButton from "components/PrimaryButton/PrimaryButton";
import styles from "./PopupAddTariff.module.scss";
import Input from "components/Input/Input";

const AddTariffPopup = ({ onClose, onSave }) => {
  const [name, setName] = useState("");
  const [minCost, setMinCost] = useState("");
  const [commission, setCommission] = useState("");
  const [error, setError] = useState(null);

  const handleSubmit = () => {
    const newMinCost = parseFloat(minCost);
    const newCommission = parseFloat(commission);

    if (!name.trim()) {
      setError("Название тарифа не может быть пустым");
      return;
    }
    if (isNaN(newMinCost) || newMinCost < 0) {
      setError("Минимальная стоимость должна быть неотрицательным числом");
      return;
    }
    if (isNaN(newCommission) || newCommission < 0) {
      setError("Комиссия должна быть неотрицательным числом");
      return;
    }

    setError(null);
    onSave({
      name: name.trim(),
      minPrice: newMinCost,
      commissionRate: newCommission,
    });
  };

  return (
    <div className={styles.popupOverlay}>
      <div className={styles.popup}>
        <h3>Добавить новый тариф</h3>
        <div className={styles.formGroup}>
          <Input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            label="Введите название тарифа"
          />
        </div>
        <div className={styles.formGroup}>
          <Input
            type="number"
            value={minCost}
            onChange={(e) => setMinCost(e.target.value)}
            step="0.01"
            min="0"
            label="Введите минимальную стоимость"
          />
        </div>
        <div className={styles.formGroup}>
          <Input
            type="number"
            value={commission}
            onChange={(e) => setCommission(e.target.value)}
            step="0.01"
            min="0"
            label="Введите комиссию"
          />
        </div>
        {error && <p className={styles.error}>{error}</p>}
        <div className={styles.popupActions}>
          <SecondButton text="Отмена" onClick={onClose} />
          <PrimaryButton text="Сохранить" onClick={handleSubmit} />
        </div>
      </div>
    </div>
  );
};

export default AddTariffPopup;
