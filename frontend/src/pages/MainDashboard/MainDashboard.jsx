import React, { useEffect, useState, useCallback, useMemo } from "react";
import OrderSidebar from "./components/OrderSidebar/OrderSidebar";
import useMedia from "hooks/useMedia";
import MobOrderBar from "./components/MobOrderBar/MobOrderBar";
import PostService from "API/PostService";
import YMap from "components/Map/Map";
import styles from "./MainDashboard.module.scss";
import CurrentOrder from "./components/CurrentOrder/CurrentOrder";
import { useUserRoles } from "hooks/useUserRoles";
import CreateComment from "./components/CreateComment/CreateComment";
import Popup from "components/Popup/Popup";
import useUserStore from "../../store/userStore";
import useSocket from "hooks/useSocket";

const MainDashboard = () => {
  const [isHidePanel, setIsHidePanel] = useState(false);
  const isSmallWindow = useMedia("(max-width: 576px)");
  const [currOrder, setCurrOrder] = useState(null);
  const role = useUserRoles();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showPopup, setShowPopup] = useState(false);

  const { user } = useUserStore();

  useEffect(() => {
    if (user.role === "Unverified") {
      setShowPopup(true);
    } else {
      setShowPopup(false);
    }
  }, [user]);

  const getCurrOrder = useCallback(async () => {
    setLoading(true);
    try {
      const response = await PostService.getCurrentOrder();
      setCurrOrder(response);
    } catch (error) {
      console.error("Error fetching current order:", error);
      setError(error.message || "Не удалось загрузить текущий заказ");
      setCurrOrder(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getCurrOrder();
  }, [getCurrOrder]);
  console.log(currOrder);

  const socketHandlers = useMemo(
    () => ({
      order_updated: (order) => {
        console.log(order);
        setCurrOrder(order);
      },

      order_removed: ({ orderId }) => {
        setCurrOrder((prev) => {
          if (prev?.order?.id === orderId) return null;
          return prev;
        });
      },
    }),
    [],
  );

  useSocket({
    userId: user?.id,
    role: user?.role,
    handlers: socketHandlers,
  });

  const handleOrderCreated = async (data) => {
    if (user.role === "Unverified") {
      setShowPopup(true);
      return false;
    }
    await PostService.createOrder(data);
    await getCurrOrder();
    return true;
  };

  const handleCancelOrder = async () => {
    setLoading(true);
    setError(null);
    try {
      await PostService.deleteCurrentOrder();
      setCurrOrder(null);
    } catch (error) {
      console.error("Error canceling order:", error);
      setError(error.message || "Ошибка при отмене заказа");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseComment = () => {
    setCurrOrder(null);
  };

  return (
    <div className={`${styles.dashboard} p-0 grid-container`}>
      {showPopup && (
        <Popup
          msg="Введите личные данные, чтобы заказать поездку"
          link="/taxi_okey/profile"
          onClose={() => setShowPopup(!showPopup)}
        />
      )}

      {currOrder && currOrder.order ? (
        <div
          className={`${
            isHidePanel
              ? "grid-col-2 md-grid-col-1"
              : "grid-col-6 xl-grid-col-3"
          } grid-col h-100 ps-0`}
        >
          {currOrder.order.orderStatus === "completed" ? (
            <CreateComment order={currOrder} onClose={handleCloseComment} />
          ) : (
            <CurrentOrder order={currOrder} onCancel={handleCancelOrder} />
          )}
        </div>
      ) : !isSmallWindow ? (
        <div
          className={`${
            isHidePanel
              ? "grid-col-2 md-grid-col-1"
              : "grid-col-6 xl-grid-col-3"
          } grid-col h-100 ps-0`}
        >
          <OrderSidebar
            handleHidePanel={() => setIsHidePanel(!isHidePanel)}
            onOrderCreated={handleOrderCreated}
          />
        </div>
      ) : (
        <MobOrderBar onOrderCreated={handleOrderCreated} />
      )}

      <div
        className={`${
          isSmallWindow || isHidePanel
            ? styles.mapContainer
            : "grid-col-6 xl-grid-col-9"
        }`}
      >
        <YMap
          isPanelHidden={isHidePanel}
          startPoint={currOrder?.order?.addressStart ?? null}
          endPoint={currOrder?.order?.addressFinish ?? null}
        />
      </div>
    </div>
  );
};

export default MainDashboard;
