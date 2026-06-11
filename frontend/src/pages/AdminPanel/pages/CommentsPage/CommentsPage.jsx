import React, { useState, useEffect, useCallback, useRef } from "react";
import { Feather } from "lucide-react";
import PostService from "API/PostService";
import Comment from "pages/AdminPanel/components/Comment/Comment";
import styles from "./CommentsPage.module.scss";

const CommentsPage = () => {
  const [comments, setComments] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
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

  const fetchComments = useCallback(async (reset = false) => {
    if (!hasMoreRef.current || loadingRef.current) return;

    setLoading(true);
    setError(null);
    try {
      const currentPage = reset ? 1 : pageRef.current;
      const response = await PostService.getComments(currentPage, limit);

      const newComments = response.comments || [];

      if (reset) {
        setComments(newComments);
        setPage(2);
      } else {
        setComments((prevComments) => {
          const existingIds = new Set(
            prevComments.map((comment) => comment.id)
          );
          const uniqueNewComments = newComments.filter(
            (comment) => !existingIds.has(comment.id)
          );
          return [...prevComments, ...uniqueNewComments];
        });
        setPage((prevPage) => prevPage + 1);
      }

      setHasMore(newComments.length === limit);
    } catch (err) {
      setError(err.message || "Ошибка при загрузке комментариев");
      console.error("Fetch comments error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComments(true);
  }, [fetchComments]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          hasMoreRef.current &&
          !loadingRef.current
        ) {
          fetchComments();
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

  const handleDeleteComment = async (commentId) => {
    const confirmed = window.confirm(
      "Вы уверены, что хотите удалить этот комментарий?"
    );
    if (!confirmed) return;

    try {
      setLoading(true);
      setError(null);
      await PostService.deleteComment(commentId);

      setComments((prevComments) =>
        prevComments.filter((comment) => comment.id !== commentId)
      );
    } catch (err) {
      setError(err.message || "Ошибка при удалении комментария");
      console.error("Delete comment error:", err);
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
              <Feather size={36} strokeWidth={1.2} />
              Панель управления
            </h2>
            <div className={`${styles.pageBody} grid-col p-0 grid-col-12`}>
              <div className={styles.scrollBar}>
                {loading && comments.length === 0 && <p>Загрузка...</p>}
                {error && <p style={{ color: "red" }}>{error}</p>}
                {comments.length === 0 && !loading && (
                  <p>Комментарии не найдены</p>
                )}
                <ul className={styles.commentsList}>
                  {comments.map((comment) => (
                    <li key={comment.id}>
                      <Comment
                        comment={comment}
                        onDelete={() => handleDeleteComment(comment.id)}
                      />
                    </li>
                  ))}
                </ul>
                {loading && comments.length > 0 && <p>Загрузка...</p>}
                {!hasMore && comments.length > 0 && (
                  <p>Все комментарии загружены</p>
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
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default CommentsPage;
