import React from "react";
import { MoveLeft } from "lucide-react";
import SecondButton from "components/SecondButton/SecondButton";
import Order from "../Order/Order";
import styles from "./OrdersList.module.scss";

const OrdersList = ({
  handleHidePanel,
  orders,
  observerRef,
  onAcceptOrder,
}) => {
  return (
    <aside className={`${styles.panel} grid-container`}>
      <MoveLeft onClick={handleHidePanel} className={styles.hidePanelBtn} />
      <div className={styles.hidePanelContent}>
        <SecondButton className="mt-2" text="Заказать" />
      </div>
      {orders.length === 0 ? (
        <div ref={observerRef}>Список заказов пуст...</div>
      ) : (
        <ul className={styles.ordersList}>
          {orders.map((order) => (
            <li key={order.id} className={`${styles.orders}`}>
              <Order data={order} onAccept={() => onAcceptOrder(order.id)} />
            </li>
          ))}
        </ul>
      )}

      <p className="text-center">Помните, комфорт – наш приоритет!</p>
    </aside>
  );
};

export default OrdersList;
