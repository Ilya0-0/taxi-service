import React, { useState, useEffect, useRef } from "react";
import { Check, MapPin, MoveLeft } from "lucide-react";
import SecondButton from "components/SecondButton/SecondButton";
import Input from "components/Input/Input";
import PostService from "API/PostService";
import styles from "./OrderSidebar.module.scss";
import { useUserRoles } from "hooks/useUserRoles";

const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

const OrderSidebar = ({ handleHidePanel, onOrderCreated }) => {
  const [formData, setFormData] = useState({
    addressStart: "",
    addressFinish: "",
  });

  const [tariffs, setTariffs] = useState([]);
  const [selectedTariff, setSelectedTariff] = useState(null);
  const [loadingTariffs, setLoadingTariffs] = useState(false);
  const [tariffError, setTariffError] = useState(null);
  const role = useUserRoles();

  const [errors, setErrors] = useState({
    addressStart: "",
    addressFinish: "",
    general: "",
  });

  const [successMessage, setSuccessMessage] = useState("");
  const [distance, setDistance] = useState(null);
  const [price, setPrice] = useState(null);

  const [startSuggestions, setStartSuggestions] = useState([]);
  const [finishSuggestions, setFinishSuggestions] = useState([]);
  const [showStartSuggestions, setShowStartSuggestions] = useState(false);
  const [showFinishSuggestions, setShowFinishSuggestions] = useState(false);

  const startInputRef = useRef(null);
  const finishInputRef = useRef(null);

  useEffect(() => {
    const fetchTariffs = async () => {
      setLoadingTariffs(true);
      setTariffError(null);
      try {
        const response = await PostService.getTariffs();
        setTariffs(response || []);
        if (response && response.length > 0) {
          const defaultTariff =
            response.find((tariff) => tariff.name === "Economy") || response[0];
          setSelectedTariff(defaultTariff.name);
        }
      } catch (error) {
        setTariffError("Ошибка при загрузке тарифов. Попробуйте снова.");
        console.error("Fetch tariffs error:", error);
      } finally {
        setLoadingTariffs(false);
      }
    };

    fetchTariffs();
  }, []);

  const calculatePrice = (distance, tariff) => {
    if (!tariff || !distance) return null;
    const minPrice = parseFloat(tariff.minPrice);
    const commissionRate = parseFloat(tariff.commissionRate);
    const basePrice = minPrice + minPrice * distance;
    const totalPrice = basePrice * (1 + commissionRate / 100);
    return totalPrice.toFixed(2);
  };

  useEffect(() => {
    if (formData.addressStart && formData.addressFinish && selectedTariff) {
      const tariff = tariffs.find((t) => t.name === selectedTariff);
      const newDistance = (Math.random() * 20 + 1).toFixed(2);
      setDistance(newDistance);
      const newPrice = calculatePrice(newDistance, tariff);
      setPrice(newPrice);
    } else {
      setDistance(null);
      setPrice(null);
    }
  }, [formData.addressStart, formData.addressFinish, selectedTariff, tariffs]);

  const fetchSuggestions = async (query, setter) => {
    if (!query) {
      setter([]);
      return;
    }

    try {
      const response = await fetch(
        `/v1/suggest?text=${encodeURIComponent(
          `Витебск, ${query}`
        )}&lang=ru_RU&apikey=b35865d0-a514-4070-a15a-ff65b2f6c5d5` +
          `&results=5` +
          `&ll=30.2049,55.1904` +
          `&spn=0.1,0.1` +
          `&strict_bounds=1` +
          `&types=geo,street` +
          `&print_address=1` +
          `&attrs=uri`
      );
      const data = await response.json();
      if (data.results) {
        setter(
          data.results.map((item) =>
            item.address ? item.address.formatted_address : item.title.text
          )
        );
      } else {
        setter([]);
      }
    } catch (error) {
      console.error("Ошибка при получении предложений:", error);
      setErrors((prev) => ({
        ...prev,
        general: "Ошибка автодополнения. Введите адрес вручную.",
      }));
      setter([]);
    }
  };

  const debouncedFetchSuggestions = debounce(fetchSuggestions, 300);

  const handleAddressStartChange = (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, addressStart: value }));
    setErrors((prev) => ({ ...prev, addressStart: "", general: "" }));
    setShowStartSuggestions(true);
    debouncedFetchSuggestions(value, setStartSuggestions);
  };

  const handleAddressFinishChange = (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, addressFinish: value }));
    setErrors((prev) => ({ ...prev, addressFinish: "", general: "" }));
    setShowFinishSuggestions(true);
    debouncedFetchSuggestions(value, setFinishSuggestions);
  };

  const handleStartSuggestionClick = (suggestion) => {
    setFormData((prev) => ({ ...prev, addressStart: suggestion }));
    setStartSuggestions([]);
    setShowStartSuggestions(false);
    setErrors((prev) => ({ ...prev, addressStart: "", general: "" }));
  };

  const handleFinishSuggestionClick = (suggestion) => {
    setFormData((prev) => ({ ...prev, addressFinish: suggestion }));
    setFinishSuggestions([]);
    setShowFinishSuggestions(false);
    setErrors((prev) => ({ ...prev, addressFinish: "", general: "" }));
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (startInputRef.current && !startInputRef.current.contains(e.target)) {
        setShowStartSuggestions(false);
      }
      if (
        finishInputRef.current &&
        !finishInputRef.current.contains(e.target)
      ) {
        setShowFinishSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleTariffClick = (tariffName) => {
    setSelectedTariff(tariffName);
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      addressStart: "",
      addressFinish: "",
      general: "",
    };

    if (!formData.addressStart.trim()) {
      newErrors.addressStart = "Начальная точка обязательна";
      isValid = false;
    }
    if (!formData.addressFinish.trim()) {
      newErrors.addressFinish = "Конечная точка обязательна";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({ addressStart: "", addressFinish: "", general: "" });
    setSuccessMessage("");

    if (!validateForm()) {
      return;
    }

    if (!selectedTariff) {
      setErrors((prev) => ({
        ...prev,
        general: "Пожалуйста, выберите тариф",
      }));
      return;
    }

    const tariff = tariffs.find((t) => t.name === selectedTariff);
    const tariffId = tariff ? tariff.id : null;

    if (!tariffId) {
      setErrors((prev) => ({
        ...prev,
        general: "Ошибка: выбранный тариф недоступен",
      }));
      return;
    }

    if (!distance || !price) {
      setErrors((prev) => ({
        ...prev,
        general: "Ошибка: не удалось вычислить цену",
      }));
      return;
    }

    const data = {
      addressStart: formData.addressStart,
      addressFinish: formData.addressFinish,
      distance: parseFloat(distance),
      tariffId,
      price: parseFloat(price),
    };

    try {
      const orderCreated = await onOrderCreated(data);
      if (!orderCreated) {
        return;
      }
      setSuccessMessage("Заказ успешно создан!");
      setFormData({ addressStart: "", addressFinish: "" });
      setDistance(null);
      setPrice(null);
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        general: "Ошибка при создании заказа. Попробуйте снова.",
      }));
    }
  };

  return (
    <aside className={`${styles.panel} grid-container`}>
      <MoveLeft onClick={handleHidePanel} className={styles.hidePanelBtn} />
      <div className={styles.hidePanelContent}>
        <div className={styles.point}>
          <MapPin size={32} color="#d12525" />
        </div>
        <div className={styles.point}>
          <MapPin size={32} color="#1d1d1d" />
        </div>
      </div>
      <div className={styles.pointsContainer}>
        {errors.general && <p className={styles.error}>{errors.general}</p>}
        {successMessage && <p className={styles.success}>{successMessage}</p>}
        <div className={styles.point}>
          <MapPin color="#d12525" />
          <div className={styles.relativeBlock}>
            <Input
              inputRef={startInputRef}
              id="addressStartInput"
              label="Начальная точка"
              name="addressStart"
              value={formData.addressStart}
              onChange={handleAddressStartChange}
              errorMessage={errors.addressStart}
            />
            {showStartSuggestions && startSuggestions.length > 0 && (
              <ul className={styles.suggestionCitiesList}>
                {startSuggestions.map((suggestion, index) => (
                  <li
                    key={index}
                    onClick={() => handleStartSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className={styles.point}>
          <MapPin color="#1d1d1d" />
          <div className={styles.relativeBlock}>
            <Input
              inputRef={finishInputRef}
              id="addressFinishInput"
              label="Конечная точка"
              name="addressFinish"
              value={formData.addressFinish}
              onChange={handleAddressFinishChange}
              errorMessage={errors.addressFinish}
            />
            {showFinishSuggestions && finishSuggestions.length > 0 && (
              <ul className={styles.suggestionCitiesList}>
                {finishSuggestions.map((suggestion, index) => (
                  <li
                    key={index}
                    onClick={() => handleFinishSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
      <div>
        {loadingTariffs && <p>Загрузка тарифов...</p>}
        {tariffError && <p className={styles.error}>{tariffError}</p>}
        {!loadingTariffs && tariffs.length === 0 && <p>Тарифы не найдены</p>}
        {distance && price && (
          <div className={styles.priceInfo}>
            <p>
              <span className={styles.label}>Дистанция:</span> {distance} км
            </p>
            <p>
              <span className={styles.label}>Стоимость:</span> {price} руб.
            </p>
          </div>
        )}
        <ul className={styles.tariffsList}>
          {tariffs.map((tariff) => (
            <li
              key={tariff.id}
              className={`${styles.tariff} ${
                selectedTariff === tariff.name ? styles.selected : ""
              }`}
              onClick={() => handleTariffClick(tariff.name)}
            >
              <span>{tariff.name}</span>
              {selectedTariff === tariff.name && <Check color={"#25D162"} />}
            </li>
          ))}
        </ul>
        <SecondButton
          className="mt-2"
          text="Заказать"
          onClick={handleSubmit}
          disabled={loadingTariffs || tariffs.length === 0}
        />
      </div>
    </aside>
  );
};

export default OrderSidebar;
