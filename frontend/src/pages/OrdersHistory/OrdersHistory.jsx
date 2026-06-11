import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { UserRound } from "lucide-react";
import useUserStore from "../../store/userStore";
import PostService from "../../API/PostService";
import styles from "./OrdersHistory.module.scss";
import OrderCard from "./components/OrderCard/OrderCard";

const links = [
  {
    nameLink: "Профиль",
    link: "/taxi_okey/profile",
  },
  {
    nameLink: "Поездки",
    link: "/taxi_okey/profile/orders_history",
  },
];

const OrdersHistory = () => {
  const location = useLocation();
  const { user } = useUserStore();

  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const observerRef = useRef(null);

  const loadOrders = useCallback(async () => {
    if (!hasMore || loading) return;

    try {
      setLoading(true);
      const data = await PostService.getOrderHistory(page);
      const formattedOrders = data.orders.map((order) => ({
        date: new Date(order.orderDate).toLocaleDateString("ru-RU"),
        price: order.price,
        from: order.addressStart,
        to: order.addressFinish,
        comment: order.comment?.textComment || "Нет комментария",
        status: order.orderStatus,
        cancellationReason: order.cancellationReason || null,
      }));

      setOrders((prev) => [...prev, ...formattedOrders]);
      setHasMore(data.hasMore);
      setPage((prev) => prev + 1);
    } catch (err) {
      setError(err.message || "Не удалось загрузить историю заказов");
    } finally {
      setLoading(false);
    }
  }, [page, hasMore, loading]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          loadOrders();
        }
      },
      { threshold: 0.1 }
    );

    if (observerRef.current && orders.length !== 0) {
      observer.observe(observerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observer.unobserve(observerRef.current);
      }
    };
  }, [loadOrders, hasMore, loading]);

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <div className="grid-container p-0 d-flex justify-content-center">
      <div className={`${styles.profile} grid-col p-0 grid-col-12`}>
        <div className={styles.banner}></div>
        <nav className={styles.nav}>
          <div className={styles.userData}>
            <UserRound className={styles.avatar} size={120} strokeWidth="0.7" />
            <span>{user?.email || "example-us@gmail.com"}</span>
          </div>
          <ul className={`${styles.links} grid-row grid-col-6 xl-grid-col-4`}>
            {links.map((link, index) => {
              const isActive = location.pathname === link.link;
              return (
                <li
                  key={index}
                  className={`${
                    isActive ? styles.activeLink : ""
                  } grid-col grid-col-6 ${styles.link}`}
                >
                  <Link to={link.link}>{link.nameLink}</Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className={`${styles.historyContainer} grid-row grid-col-12`}>
          <div
            className={`${styles.cardsContainer} grid-col md-grid-col-8 lg-grid-col-6 xxl-grid-col-6`}
          >
            {orders.length > 0
              ? orders.map((order, index) => (
                  <OrderCard key={`${order.date}-${index}`} order={order} />
                ))
              : !loading && (
                  <p className={styles.noOrders}>История заказов пуста</p>
                )}
            {loading && <p className={styles.loading}>Загрузка...</p>}
            <div ref={observerRef} style={{ height: "20px" }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrdersHistory;
