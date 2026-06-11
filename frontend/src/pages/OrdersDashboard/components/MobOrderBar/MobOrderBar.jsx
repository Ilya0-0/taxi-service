import React, { useState } from "react";
import { MoveDown } from "lucide-react";
import Order from "../Order/Order";
import SecondButton from "components/SecondButton/SecondButton";
import styles from "./MobOrderBar.module.scss";
import PrimaryButton from "components/PrimaryButton/PrimaryButton";

const MobOrderBar = ({ orders }) => {
  const [isPanelHide, setIsPanelHide] = useState(true);
  return isPanelHide ? (
    <aside className={`${styles.panel} grid-container`}>
      <MoveDown
        onClick={(prevState) => setIsPanelHide(!prevState)}
        className={styles.hidePanelBtn}
      />
      <ul className={styles.ordersList}>
        {orders.map((order, id) => (
          <li key={id} className={`${styles.orders}`}>
            <Order data={order} />
          </li>
        ))}
      </ul>
    </aside>
  ) : (
    <div className={styles.openPanel}>
      <SecondButton
        onClick={() => setIsPanelHide((prevState) => !prevState)}
        text="Найти заказ"
      />
    </div>
  );
};

export default MobOrderBar;
