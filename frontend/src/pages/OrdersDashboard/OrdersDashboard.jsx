import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import OrdersList from "./components/OrdersList/OrdersList";
import useMedia from "hooks/useMedia";
import MobOrderBar from "./components/MobOrderBar/MobOrderBar";
import YMap from "components/Map/Map";
import PostService from "API/PostService";
import styles from "./OrdersDashboard.module.scss";
import CurrentOrder from "./components/CurrentOrder/CurrentOrder";
import ReasonOfCancelList from "./components/ReasonOfCancelList/ReasonOfCancelList";
import useSocket from "hooks/useSocket";
import useUserStore from "../../store/userStore";

const OrdersDashboard = () => {
  const [isHidePanel, setIsHidePanel] = useState(false);
  const isSmallWindow = useMedia("(max-width: 675px)");
  const [currOrder, setCurrOrder] = useState(null);
  const { user } = useUserStore();
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [tariffs, setTariffs] = useState([]);
  const [loadingTariffs, setLoadingTariffs] = useState(false);
  const [tariffError, setTariffError] = useState(null);

  const observerRef = useRef(null);
  const hasMoreRef = useRef(hasMore);
  const loadingRef = useRef(loading);

  useEffect(() => {
    hasMoreRef.current = hasMore;
    loadingRef.current = loading;
  }, [hasMore, loading]);

  const socketHandlers = useMemo(
    () => ({
      new_order: (newOrder) => {
        setOrders((prev) => {
          if (prev.some((o) => o.id === newOrder.id)) return prev;
          return [newOrder, ...prev];
        });
      },

      order_removed: ({ orderId }) => {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
        setCurrOrder((prev) => (prev?.order?.id === orderId ? null : prev));
      },

      order_updated: (data) => {
        setOrders((prev) => prev.filter((o) => o.id !== data.order.id));

        const isFinished = data.order.orderStatus === "completed";
        setCurrOrder(isFinished ? null : data);
      },
    }),
    [user?.id],
  );

  useSocket({
    userId: user?.id,
    role: user?.role,
    handlers: socketHandlers,
  });

  useEffect(() => {
    const fetchTariffs = async () => {
      setLoadingTariffs(true);
      setTariffError(null);
      try {
        const response = await PostService.getTariffs();
        setTariffs(response || []);
      } catch (err) {
        setTariffError("Ошибка при загрузке тарифов. Попробуйте снова.");
        console.error("Fetch tariffs error:", err);
      } finally {
        setLoadingTariffs(false);
      }
    };
    fetchTariffs();
  }, []);

  const formatOrders = useCallback(
    (rawOrders) =>
      rawOrders.map((order) => {
        const tariff = tariffs.find((t) => t.id === order.tariffId);
        return {
          id: order.id,
          distance: parseFloat(order.distance),
          from: order.addressStart,
          to: order.addressFinish,
          tariff: tariff ? tariff.name : "Неизвестный тариф",
          price: parseFloat(order.price),
        };
      }),
    [tariffs],
  );

  const getCurrOrder = useCallback(async () => {
    try {
      const response = await PostService.getCurrentOrder();
      setCurrOrder(response);
      return response;
    } catch (err) {
      setError(err.message || "Не удалось загрузить текущий заказ");
      console.error("Error fetching current order:", err);
      return null;
    }
  }, []);

  const loadOrders = useCallback(
    async (reset = false) => {
      if (!reset && (!hasMoreRef.current || loadingRef.current)) return;

      setLoading(true);
      try {
        const currentPage = reset ? 1 : page;
        const rawData = await PostService.getWaitingOrders(currentPage);
        const data = Array.isArray(rawData)
          ? { orders: [], hasMore: false }
          : rawData || { orders: [], hasMore: false };

        const formatted = formatOrders(data.orders || []);

        setOrders((prev) => {
          if (reset) {
            const serverIds = new Set(formatted.map((o) => o.id));
            const socketOnly = prev.filter((o) => !serverIds.has(o.id));
            return [...socketOnly, ...formatted];
          }
          const existingIds = new Set(prev.map((o) => o.id));
          return [...prev, ...formatted.filter((o) => !existingIds.has(o.id))];
        });

        setPage(reset ? 2 : (p) => p + 1);
        setHasMore(data.hasMore || false);
      } catch (err) {
        setError(err.message || "Не удалось загрузить заказы");
      } finally {
        setLoading(false);
      }
    },
    [page, formatOrders],
  );

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const current = await getCurrOrder();
      if (!current) await loadOrders();
      setLoading(false);
    };
    init();
  }, []);

  useEffect(() => {
    if (currOrder) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          loadOrders();
        }
      },
      { threshold: 0.1 },
    );

    if (observerRef.current) observer.observe(observerRef.current);

    return () => {
      if (observerRef.current) observer.unobserve(observerRef.current);
    };
  }, [hasMore, loading, currOrder, loadOrders]);

  const handleAcceptOrder = async (orderId) => {
    try {
      setLoading(true);
      await PostService.acceptOrder(orderId);
    } catch (err) {
      setError(err.message || "Ошибка при принятии заказа");
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteOrder = async (orderId) => {
    console.log("complete");
    try {
      setLoading(true);
      await PostService.completeOrder(orderId);
    } catch (err) {
      setError(err.message || "Ошибка при завершении заказа");
      await getCurrOrder();
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      setLoading(true);
      await PostService.cancelOrder(orderId, { reason: null });
    } catch (err) {
      setError(err.message || "Ошибка при отмене заказа");
      await getCurrOrder();
    } finally {
      setLoading(false);
    }
  };

  const handleCloseWindow = () => setCurrOrder(null);
  const handleSetReason = () => setCurrOrder(null);
  console.log(currOrder);
  return (
    <div className={`${styles.dashboard} p-0 grid-container`}>
      {currOrder?.order ? (
        <div
          className={`${styles.panel} ${
            isHidePanel
              ? "grid-col-2 md-grid-col-1"
              : "grid-col-8 xl-grid-col-4"
          } grid-col h-100 ps-0`}
        >
          {currOrder.order.orderStatus === "canceled" ? (
            <ReasonOfCancelList
              onSetReason={handleSetReason}
              orderId={currOrder.order.id}
            />
          ) : (
            <CurrentOrder
              order={currOrder}
              onComplete={handleCompleteOrder}
              onCancel={handleCancelOrder}
              onClose={handleCloseWindow}
            />
          )}
        </div>
      ) : (
        <>
          {loading && <p className={styles.loading}>Загрузка...</p>}
          {error && <p className={styles.error}>{error}</p>}
          {loadingTariffs && (
            <p className={styles.loading}>Загрузка тарифов...</p>
          )}
          {tariffError && <p className={styles.error}>{tariffError}</p>}

          {!isSmallWindow ? (
            <div
              className={`${styles.panel} ${
                isHidePanel
                  ? "grid-col-2 md-grid-col-1"
                  : "grid-col-8 xl-grid-col-4"
              } grid-col h-100 ps-0`}
            >
              <OrdersList
                orders={orders}
                observerRef={observerRef}
                handleHidePanel={() => setIsHidePanel(!isHidePanel)}
                onAcceptOrder={handleAcceptOrder}
              />
            </div>
          ) : (
            <MobOrderBar orders={orders} />
          )}
        </>
      )}

      <div
        className={`${
          isSmallWindow || isHidePanel
            ? styles.mapContainer
            : "grid-col-6 xl-grid-col-8"
        }`}
      >
        <YMap
          isPanelHidden={isHidePanel}
          startPoint={currOrder?.order?.addressStart || null}
          endPoint={currOrder?.order?.addressFinish || null}
        />
      </div>
    </div>
  );
};

export default OrdersDashboard;
