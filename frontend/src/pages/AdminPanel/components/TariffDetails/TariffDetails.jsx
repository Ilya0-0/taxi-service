import React, { useState, useEffect } from "react";
import EditableText from "components/EditableText/EditableText";
import styles from "./TariffDetails.module.scss";

const TariffDetails = ({ tariffData, onChange }) => {
  const [minCost, setMinCost] = useState(tariffData.minCost);
  const [commission, setCommission] = useState(tariffData.commission);

  useEffect(() => {
    setMinCost(tariffData.minCost);
    setCommission(tariffData.commission);
  }, [tariffData]);

  useEffect(() => {
    const newMinCost = parseFloat(minCost);
    const newCommission = parseFloat(commission);
    if (
      isNaN(newMinCost) ||
      isNaN(newCommission) ||
      newMinCost < 0 ||
      newCommission < 0
    ) {
      onChange(null);
      return;
    }
    if (
      newMinCost !== tariffData.minCost ||
      newCommission !== tariffData.commission
    ) {
      onChange({
        minCost: newMinCost,
        commission: newCommission,
      });
    } else {
      onChange(null);
    }
  }, [minCost, commission]);

  const handleMinCostSave = (newValue) => {
    const value = parseFloat(newValue);
    if (!isNaN(value) && value >= 0) {
      setMinCost(value);
    }
  };

  const handleCommissionSave = (newValue) => {
    const value = parseFloat(newValue);
    if (!isNaN(value) && value >= 0) {
      setCommission(value);
    }
  };

  return (
    <div className={styles.tariffDataContainer}>
      <div className={styles.tariffData}>
        <div className={styles.tariffDataItem}>
          <EditableText
            label="Минимальная стоимость:"
            initialValue={minCost}
            onSave={handleMinCostSave}
          />
        </div>
        <div className={styles.tariffDataItem}>
          <EditableText
            label="Комиссия с поездки(%):"
            initialValue={commission}
            onSave={handleCommissionSave}
          />
        </div>
      </div>
    </div>
  );
};

export default TariffDetails;
