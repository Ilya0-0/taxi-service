import React, { useState, useEffect, useCallback, useRef } from "react";
import { Mail } from "lucide-react";
import Feedback from "pages/AdminPanel/components/Feedback/Feedback";
import PostService from "API/PostService";
import styles from "./PartnersPage.module.scss";

const PartnersPage = () => {
  const [pinnedFeedbacks, setPinnedFeedbacks] = useState([]);
  const [otherFeedbacks, setOtherFeedbacks] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [processingFeedbackId, setProcessingFeedbackId] = useState(null);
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

  const fetchFeedbacks = useCallback(
    async (reset = false) => {
      if (!hasMoreRef.current || loadingRef.current) return;

      setLoading(true);
      setError(null);
      try {
        const currentPage = reset ? 1 : pageRef.current;
        const response = await PostService.getFeedbacks(currentPage, limit);
        const {
          pinnedFeedbacks: newPinned,
          otherFeedbacks: newOther,
          count,
        } = response;

        if (reset) {
          setPinnedFeedbacks(newPinned || []);
          setOtherFeedbacks(newOther || []);
          setPage(2);
        } else {
          setPinnedFeedbacks((prevPinned) => {
            const existingIds = new Set(prevPinned.map((fb) => fb.id));
            const uniqueNewPinned = newPinned.filter(
              (fb) => !existingIds.has(fb.id),
            );
            return [...prevPinned, ...uniqueNewPinned];
          });
          setOtherFeedbacks((prevOther) => {
            const existingIds = new Set(prevOther.map((fb) => fb.id));
            const uniqueNewOther = newOther.filter(
              (fb) => !existingIds.has(fb.id),
            );
            return [...prevOther, ...uniqueNewOther];
          });
          setPage((prevPage) => prevPage + 1);
        }

        setHasMore(
          newOther.length === limit &&
            pinnedFeedbacks.length + otherFeedbacks.length < count,
        );
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          setError("Ошибка авторизации. Пожалуйста, войдите снова.");
          setTimeout(() => {
            window.location.href = "/login";
          }, 2000);
        } else {
          setError(err.message || "Ошибка при загрузке заявок");
          console.error("Fetch feedbacks error:", err);
        }
      } finally {
        setLoading(false);
      }
    },
    [pinnedFeedbacks, otherFeedbacks],
  );

  useEffect(() => {
    fetchFeedbacks(true);
  }, [fetchFeedbacks]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          hasMoreRef.current &&
          !loadingRef.current
        ) {
          fetchFeedbacks();
        }
      },
      { threshold: 0.1 },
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

  const handleDeleteFeedback = async (feedbackId) => {
    const confirmed = window.confirm(
      "Вы уверены, что хотите удалить эту заявку?",
    );
    if (!confirmed) return;

    try {
      setProcessingFeedbackId(feedbackId);
      setError(null);
      await PostService.deleteFeedback(feedbackId);
      console.log(`Заявка ${feedbackId} удалена`);

      setPinnedFeedbacks((prev) =>
        prev.filter((feedback) => feedback.id !== feedbackId),
      );
      setOtherFeedbacks((prev) =>
        prev.filter((feedback) => feedback.id !== feedbackId),
      );
    } catch (err) {
      setError(err.message || "Ошибка при удалении заявки");
      console.error("Delete feedback error:", err);
    } finally {
      setProcessingFeedbackId(null);
    }
  };

  const handleAcceptFeedback = async (feedbackId) => {
    const confirmed = window.confirm(
      "Вы уверены, что хотите принять эту заявку?",
    );
    if (!confirmed) return;

    try {
      setProcessingFeedbackId(feedbackId);
      setError(null);
      await PostService.acceptFeedback(feedbackId);
      console.log(`Заявка ${feedbackId} принята`);

      setPinnedFeedbacks((prev) =>
        prev.filter((feedback) => feedback.id !== feedbackId),
      );
      setOtherFeedbacks((prev) =>
        prev.filter((feedback) => feedback.id !== feedbackId),
      );
    } catch (err) {
      setError(err.message || "Ошибка при принятии заявки");
      console.error("Accept feedback error:", err);
    } finally {
      setProcessingFeedbackId(null);
    }
  };

  const handlePinFeedback = async (feedbackId, isPinned) => {
    try {
      setProcessingFeedbackId(feedbackId);
      setError(null);
      await PostService.pinFeedback(feedbackId, !isPinned);
      console.log(
        `Заявка ${feedbackId} ${!isPinned ? "закреплена" : "откреплена"}`,
      );

      if (isPinned) {
        const feedback = pinnedFeedbacks.find((fb) => fb.id === feedbackId);
        setPinnedFeedbacks((prev) => prev.filter((fb) => fb.id !== feedbackId));
        setOtherFeedbacks((prev) => [
          ...prev,
          { ...feedback, isPinned: false },
        ]);
      } else {
        const feedback = otherFeedbacks.find((fb) => fb.id === feedbackId);
        setOtherFeedbacks((prev) => prev.filter((fb) => fb.id !== feedbackId));
        setPinnedFeedbacks((prev) => [
          ...prev,
          { ...feedback, isPinned: true },
        ]);
      }
    } catch (err) {
      setError(err.message || "Ошибка при закреплении/откреплении заявки");
      console.error("Pin feedback error:", err);
    } finally {
      setProcessingFeedbackId(null);
    }
  };

  const allFeedbacks = [...pinnedFeedbacks, ...otherFeedbacks];

  return (
    <div className="grid-container h-100 p-0 d-flex">
      <div className={`${styles.container} h-100 grid-row`}>
        <div className="grid-col h-100 grid-col-12">
          <section className={styles.page}>
            <h2 className={styles.pageTitle}>
              <Mail size={36} strokeWidth={1.2} />
              Заявки на партнерство
            </h2>
            <div className={`${styles.pageBody} grid-col p-0 grid-col-12`}>
              <div className={styles.scrollBar}>
                {loading && allFeedbacks.length === 0 && <p>Загрузка...</p>}
                {error && <p style={{ color: "red" }}>{error}</p>}
                {allFeedbacks.length === 0 && !loading && (
                  <p>Заявки не найдены</p>
                )}
                <ul className={styles.feedbacksList}>
                  {allFeedbacks.map((feedback) => (
                    <li key={feedback.id}>
                      <Feedback
                        feedback={feedback}
                        onDelete={() => handleDeleteFeedback(feedback.id)}
                        onAccept={() => handleAcceptFeedback(feedback.id)}
                        onPin={() =>
                          handlePinFeedback(feedback.id, feedback.isPinned)
                        }
                        isProcessing={processingFeedbackId === feedback.id}
                      />
                    </li>
                  ))}
                </ul>
                {loading && allFeedbacks.length > 0 && <p>Загрузка...</p>}
                {!hasMore && allFeedbacks.length > 0 && (
                  <p>Все заявки загружены</p>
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

export default PartnersPage;
