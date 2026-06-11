import React, { useState, useEffect } from "react";
import styles from "./styles.module.scss";

const DataFetcherWrapper = ({ fetchCallback, dataProcessor, children }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetchCallback();
        const rawData = response;
        const processedData = dataProcessor ? dataProcessor(rawData) : rawData;
        setData(processedData);
      } catch (err) {
        setError(err.message);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [fetchCallback, dataProcessor]);

  if (loading) {
    return (
      <div className={styles.chartContainer}>
        <p>Загрузка данных...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.chartContainer}>
        <p>Ошибка: {error}</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={styles.chartContainer}>
        <p>Нет данных для отображения.</p>
      </div>
    );
  }

  return <div className={styles.chartContainer}>{children(data)}</div>;
};

export default DataFetcherWrapper;
