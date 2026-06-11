import React, { useState, useEffect } from "react";
import { TrendingUpDown } from "lucide-react";
import SecondButton from "components/SecondButton/SecondButton";
import PrimaryButton from "components/PrimaryButton/PrimaryButton";
import TariffDetails from "pages/AdminPanel/components/TariffDetails/TariffDetails";
import PostService from "API/PostService";
import AddTariffPopup from "../../components/PopupAddTariff/PopupAddTariff";
import styles from "./TariffsPage.module.scss";

const TariffsPage = () => {
  const [tariffs, setTariffs] = useState({});
  const [selectedTariff, setSelectedTariff] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [updatedTariffData, setUpdatedTariffData] = useState(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const fetchTariffs = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await PostService.getTariffs();
      const tariffsObject = response.reduce((acc, tariff) => {
        acc[tariff.name] = {
          id: tariff.id,
          minCost: tariff.minPrice,
          commission: tariff.commissionRate,
        };
        return acc;
      }, {});
      setTariffs(tariffsObject);
      const firstTariffName = Object.keys(tariffsObject)[0];
      setSelectedTariff(firstTariffName || null);
    } catch (err) {
      setError(err.message || "Ошибка при загрузке тарифов");
      console.error("Fetch tariffs error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTariffs();
  }, []);

  const handleTariffChange = (tariffName) => {
    setSelectedTariff(tariffName);
    setUpdatedTariffData(null);
  };

  const handleTariffDataChange = (newData) => {
    setUpdatedTariffData(newData);
  };

  const handleSave = async () => {
    if (!updatedTariffData || !selectedTariff) {
      console.log("Нет изменений для сохранения");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const tariffId = tariffs[selectedTariff].id;
      const dateToUpdate = {
        minPrice: updatedTariffData.minCost,
        commissionRate: updatedTariffData.commission,
      };
      await PostService.updateTariff(tariffId, dateToUpdate);
      console.log(`Тариф ${selectedTariff} обновлен`);

      setTariffs((prevTariffs) => ({
        ...prevTariffs,
        [selectedTariff]: {
          ...prevTariffs[selectedTariff],
          ...updatedTariffData,
        },
      }));
      setUpdatedTariffData(null);
    } catch (err) {
      setError(err.message || "Ошибка при обновлении тарифа");
      console.error("Update tariff error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTariff = async (newTariff) => {
    if (tariffs[newTariff.name]) {
      setError("Тариф с таким названием уже существует в списке");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await PostService.createTariff(newTariff);
      console.log("Тариф создан:", response);

      const createdTariff = response.data;

      setTariffs((prevTariffs) => ({
        ...prevTariffs,
        [createdTariff.name]: {
          id: createdTariff.id,
          minCost: createdTariff.minPrice,
          commission: createdTariff.commissionRate,
        },
      }));

      setSelectedTariff(newTariff.name);
      setIsPopupOpen(false);
    } catch (err) {
      setError(err.message || "Ошибка при создании тарифа");
      console.error("Create tariff error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTariff = async () => {
    if (!selectedTariff) {
      console.log("handleDeleteTariff: тариф не выбран");
      return;
    }

    const confirmed = window.confirm(
      `Вы уверены, что хотите удалить тариф "${selectedTariff}"?`,
    );
    if (!confirmed) return;

    try {
      setLoading(true);
      setError(null);
      const tariffId = tariffs[selectedTariff].id;
      await PostService.deleteTariff(tariffId);
      console.log(`Тариф ${selectedTariff} удален`);

      const updatedTariffs = { ...tariffs };
      delete updatedTariffs[selectedTariff];
      setTariffs(updatedTariffs);

      const remainingTariffs = Object.keys(updatedTariffs);
      const newSelectedTariff =
        remainingTariffs.length > 0 ? remainingTariffs[0] : null;
      setSelectedTariff(newSelectedTariff);
      setUpdatedTariffData(null);
    } catch (err) {
      setError(err.message || "Ошибка при удалении тарифа");
      console.error("Delete tariff error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !Object.keys(tariffs).length) {
    return <div>Загрузка...</div>;
  }

  if (error && !Object.keys(tariffs).length) {
    return <div style={{ color: "red" }}>{error}</div>;
  }

  if (!Object.keys(tariffs).length) {
    return <div>Тарифы не найдены</div>;
  }

  return (
    <div className="grid-container h-100 p-0 d-flex">
      <div className={`${styles.container} h-100 grid-row`}>
        <div className="grid-col h-100 grid-col-12">
          <section className={styles.page}>
            <h2 className={styles.pageTitle}>
              <TrendingUpDown size={36} strokeWidth={1.2} />
              Управление тарифом
            </h2>
            <div className={`${styles.pageBody} grid-col p-0 grid-col-12`}>
              <div className={styles.tariffLinks}>
                {Object.keys(tariffs).map((tariffName) => (
                  <SecondButton
                    key={tariffName}
                    text={tariffName}
                    onClick={() => handleTariffChange(tariffName)}
                    className={
                      selectedTariff === tariffName ? styles.activeTariff : ""
                    }
                  />
                ))}
              </div>

              {selectedTariff && (
                <div className={styles.tariffDetails}>
                  <TariffDetails
                    tariffName={selectedTariff}
                    tariffData={tariffs[selectedTariff]}
                    onChange={handleTariffDataChange}
                  />
                  <div className="grid-col-12 md-grid-col-6 xl-grid-col-4 mb-2">
                    <SecondButton
                      text="Удалить"
                      onClick={handleDeleteTariff}
                      disabled={loading || !selectedTariff}
                    />
                  </div>
                </div>
              )}

              {error && <p style={{ color: "red" }}>{error}</p>}
              <div className="grid-col grid-col-12 md-grid-col-6 xl-grid-col-4 mb-2">
                <SecondButton
                  text="Добавить"
                  onClick={() => setIsPopupOpen(true)}
                  disabled={loading}
                />
                <PrimaryButton
                  text={loading ? "Сохранение..." : "Сохранить"}
                  onClick={handleSave}
                  disabled={!updatedTariffData || loading}
                />

                {isPopupOpen && (
                  <AddTariffPopup
                    onClose={() => setIsPopupOpen(false)}
                    onSave={handleAddTariff}
                  />
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TariffsPage;
