import React, { useState } from "react";
import { Check, MapPin, MoveDown } from "lucide-react";
import SecondButton from "components/SecondButton/SecondButton";
import Input from "components/Input/Input";
import styles from "./MobOrderBar.module.scss";

const MobOrderBar = ({ handleHidePanel, onOrderCreated }) => {
  const [selectedTariff, setSelectedTariff] = useState("Эконом");
  const [isPanelHide, setIsPanelHide] = useState(true);

  const tariffs = ["Эконом", "Комфорт", "Детский", "Бизнес"];

  const handleTariffClick = (tariff) => {
    setSelectedTariff(tariff);
  };

  return isPanelHide ? (
    <aside className={`${styles.panel} grid-container`}>
      <MoveDown
        onClick={(prevState) => setIsPanelHide(!prevState)}
        className={styles.hidePanelBtn}
      />
      <div className={styles.hidePanelContent}>
        <div className={styles.point}>
          <MapPin size={32} color="#d12525" />
        </div>
        <div className={styles.point}>
          <MapPin size={32} color="#1d1d1d" />
        </div>
      </div>
      <div className={styles.pointsContainer}>
        <div className={styles.point}>
          <MapPin color="#d12525" />
          <Input label="Начальная точка" />
        </div>
        <div className={styles.point}>
          <MapPin color="#1d1d1d" />
          <Input label="Конечная точка" />
        </div>
      </div>
      <div className="">
        <ul className={styles.tariffsList}>
          {tariffs.map((tariff) => (
            <li
              key={tariff}
              className={`${styles.tariff} ${
                selectedTariff === tariff ? styles.selected : ""
              }`}
              onClick={() => handleTariffClick(tariff)}
            >
              <span>{tariff}</span>
              {selectedTariff === tariff && <Check color={"#25D162"} />}
            </li>
          ))}
        </ul>
        <SecondButton className="mt-2" text="Заказать" />
      </div>
    </aside>
  ) : (
    <div className={styles.openPanel}>
      <SecondButton
        onClick={() => setIsPanelHide((prevState) => !prevState)}
        text="Указать маршрут"
      />
    </div>
  );
};

export default MobOrderBar;
