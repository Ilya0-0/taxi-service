import React, { useState, useEffect, useCallback, useRef } from "react";
import { UserCog } from "lucide-react";
import Input from "components/Input/Input";
import SecondButton from "components/SecondButton/SecondButton";
import User from "pages/AdminPanel/components/User/User";
import PrimaryButton from "components/PrimaryButton/PrimaryButton";
import PostService from "API/PostService";
import styles from "./UsersPage.module.scss";

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [changedUser, setChangedUser] = useState(null);
  const limit = 10;

  const pageRef = useRef(page);
  const hasMoreRef = useRef(hasMore);
  const loadingRef = useRef(loading);

  useEffect(() => {
    pageRef.current = page;
    hasMoreRef.current = hasMore;
    loadingRef.current = loading;
  }, [page, hasMore, loading]);

  const observerRef = useRef(null);

  const fetchUsers = useCallback(async (reset = false) => {
    if (!hasMoreRef.current || loadingRef.current) return;

    setLoading(true);
    setError(null);
    try {
      const currentPage = reset ? 1 : pageRef.current;
      const response = await PostService.getAllUsers(
        currentPage.toString(),
        limit.toString()
      );
      const newUsers = response.rows || [];

      if (reset) {
        setUsers(newUsers);
        setFilteredUsers(newUsers);
        setPage(2);
      } else {
        setUsers((prevUsers) => {
          const existingIds = new Set(prevUsers.map((user) => user.id));
          const uniqueNewUsers = newUsers.filter(
            (user) => !existingIds.has(user.id)
          );
          return [...prevUsers, ...uniqueNewUsers];
        });
        setFilteredUsers((prevUsers) => {
          const existingIds = new Set(prevUsers.map((user) => user.id));
          const uniqueNewUsers = newUsers.filter(
            (user) => !existingIds.has(user.id)
          );
          return [...prevUsers, ...uniqueNewUsers];
        });
        setPage((prevPage) => prevPage + 1);
      }

      setHasMore(newUsers.length === limit);
    } catch (err) {
      setError(err.message || "Ошибка при загрузке пользователей");
      console.error("Fetch users error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers(true);
  }, [fetchUsers]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          hasMoreRef.current &&
          !loadingRef.current
        ) {
          fetchUsers();
        }
      },
      { threshold: 0.1 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observer.unobserve(observerRef.current);
      }
    };
  }, []);

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setFilteredUsers(users);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = users.filter(
      (user) =>
        user.email.toLowerCase().includes(query) ||
        user.fullName?.toLowerCase().includes(query)
    );
    setFilteredUsers(filtered);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleRoleChange = (userId, newRole) => {
    setChangedUser({ userId, newRole });
  };

  const handleDelete = async (userId) => {
    const user = users.find((u) => u.id === userId);
    if (
      !window.confirm(
        `Вы уверены, что хотите удалить пользователя ${
          user?.fullName || "Неизвестный"
        }?`
      )
    ) {
      return;
    }
    try {
      setError(null);
      await PostService.deleteUser(userId);
      setUsers((prevUsers) => prevUsers.filter((u) => u.id !== userId));
      setFilteredUsers((prevUsers) => prevUsers.filter((u) => u.id !== userId));
    } catch (err) {
      setError(err.message || "Ошибка при удалении пользователя");
      console.error("Delete user error:", err);
    }
  };

  const handleSave = async () => {
    if (!changedUser) {
      console.log("Нет изменений для сохранения");
      return;
    }

    const { userId, newRole } = changedUser;
    try {
      setLoading(true);
      setError(null);
      await PostService.updateUserRole(userId, newRole);

      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === userId ? { ...user, role: { roleName: newRole } } : user
        )
      );
      setFilteredUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === userId ? { ...user, role: { roleName: newRole } } : user
        )
      );
      setChangedUser(null);
    } catch (err) {
      setError(err.message || "Ошибка при обновлении роли");
      console.error("Update role error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid-container h-100 p-0 d-flex">
      <div className={`${styles.container} h-100 grid-row`}>
        <div className="grid-col h-100 grid-col-12">
          <section className={styles.page}>
            <h2 className={styles.pageTitle}>
              <UserCog size={36} strokeWidth={1.2} />
              Панель управления
            </h2>
            <div className={`${styles.pageBody} grid-col p-0 grid-col-12`}>
              <div className={`${styles.searchBar}`}>
                <div className="grid-col ps-0 grid-col-12 xl-grid-col-6">
                  <Input
                    label="Поиск"
                    value={searchQuery}
                    onChange={handleSearchChange}
                  />
                </div>
                <div className="grid-col p-0">
                  <SecondButton text="Найти" onClick={handleSearch} />
                </div>
              </div>
              <div className={styles.scrollBar}>
                {loading && users.length === 0 && <p>Загрузка...</p>}
                {error && <p style={{ color: "red" }}>{error}</p>}
                {filteredUsers.length === 0 && !loading && (
                  <p>Пользователи не найдены</p>
                )}
                <ul className={styles.userList}>
                  {filteredUsers.map((user) => (
                    <li key={user.id}>
                      <User
                        user={user}
                        onRoleChange={handleRoleChange}
                        onDelete={handleDelete}
                      />
                    </li>
                  ))}
                </ul>
                {loading && users.length > 0 && <p>Загрузка...</p>}
                {!hasMore && users.length > 0 && (
                  <p>Все пользователи загружены</p>
                )}
                {hasMore && (
                  <div
                    ref={observerRef}
                    style={{
                      height: "20px",
                      background: "transparent",
                      textAlign: "center",
                    }}
                  >
                    {loading && <p>Загрузка...</p>}
                  </div>
                )}
              </div>
              <div className="grid-col grid-col-12 md-grid-col-6 xl-grid-col-4 mb-2">
                <PrimaryButton
                  text="Сохранить"
                  onClick={handleSave}
                  disabled={!changedUser}
                />
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default UsersPage;
