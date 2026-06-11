import React, { useState } from "react";
import banner2 from "assets/partnershipBannerImg2.png";
import Input from "components/Input/Input";
import PrimaryButton from "components/PrimaryButton/PrimaryButton";
import PostService from "../../API/PostService";
import styles from "./Partnership.module.scss";

const Partnership = () => {
  const [formData, setFormData] = useState({
    ownerName: "",
    ownerEmail: "",
    name: "",
    color: "",
    number: "",
  });

  const [errors, setErrors] = useState({
    ownerName: "",
    ownerEmail: "",
    name: "",
    color: "",
    number: "",
    general: "",
  });

  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "", general: "" }));
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      ownerName: "",
      ownerEmail: "",
      name: "",
      color: "",
      number: "",
      general: "",
    };

    if (!formData.ownerName.trim()) {
      newErrors.ownerName = "Имя обязательно";
      isValid = false;
    }
    if (!formData.ownerEmail.trim()) {
      newErrors.ownerEmail = "Email обязателен";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.ownerEmail)) {
      newErrors.ownerEmail = "Введите корректный email";
      isValid = false;
    }
    if (!formData.name.trim()) {
      newErrors.name = "Марка автомобиля обязательна";
      isValid = false;
    }
    if (!formData.color.trim()) {
      newErrors.color = "Цвет автомобиля обязателен";
      isValid = false;
    }
    if (!formData.number.trim()) {
      newErrors.number = "Номер автомобиля обязателен";
      isValid = false;
    } else if (!/^\d{4}\s[A-Z]{2}-[1-7]$/.test(formData.number)) {
      newErrors.number = "Номер должен быть в формате XXXX NN-X";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");
    setErrors({
      ownerName: "",
      ownerEmail: "",
      name: "",
      color: "",
      number: "",
      general: "",
    });

    if (!validateForm()) {
      return;
    }

    const data = {
      ownerName: formData.ownerName,
      ownerEmail: formData.ownerEmail,
      name: formData.name,
      color: formData.color,
      number: formData.number,
    };

    try {
      await PostService.createFeedback(data);
      setSuccessMessage("Заявка успешно отправлена! Мы свяжемся с вами.");
      setFormData({
        ownerName: "",
        ownerEmail: "",
        name: "",
        color: "",
        number: "",
      });
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        general:
          error.message || "Ошибка при отправке заявки. Попробуйте снова.",
      }));
    }
  };

  return (
    <div
      className={`${styles.partnership} grid-container p-0 d-flex justify-content-center`}
    >
      <div className={`${styles.banner} grid-col grid-col-12`}>
        <div className={`grid-col p-0 grid-col-10 d-flex align-items-center`}>
          <div
            className={`${styles.bannerTextContainer} grid-col-12 lg-grid-col-8`}
          >
            <h1>Партнерство с нами – Ваш путь к успеху!</h1>
            <p>
              Станьте частью нашего успешного такси-сервиса и начните
              зарабатывать с нами уже сегодня!
            </p>
          </div>
        </div>
      </div>
      <div className={`${styles.body} grid-col grid-col-12`}>
        <div className={`grid-col p-0 grid-col-12 md-grid-col-10`}>
          <h4>Для кого это предложение?</h4>
          <div className={`grid-row`}>
            <div className={`grid-col grid-col-12 lg-grid-col-8 mb-2`}>
              <div className={`${styles.textBlock}`}>
                <p>
                  Сотрудничество с нашим такси – это отличная возможность для
                  компаний и частных лиц, стремящихся к развитию.
                </p>
              </div>
            </div>
            <div className={`${styles.imgBlock} grid-col grid-col-4`}>
              <div className={`${styles.textBlock} ${styles.p_0}`}>
                <img src={banner2} alt="" />
              </div>
            </div>
            <div className={`grid-col grid-col-12 lg-grid-col-6 mb-2`}>
              <div className={`${styles.textBlock} ${styles.highlights}`}>
                <p>Мы предлагаем партнёрство</p>
              </div>
            </div>
          </div>
          <div className="grid-row mb-2">
            <div className={`grid-col grid-col-12`}>
              <div className={`${styles.textBlock}`}>
                <h4>Для водителей</h4>
                <ul className={styles.list}>
                  <li>💸 Гибкий график</li>
                  <li>🛠 Техническая поддержка</li>
                  <li>🚗 Надежные клиенты</li>
                  <li>📊 Прозрачные доходы</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="grid-row mb-2">
            <div className={`grid-col grid-col-12`}>
              <div className={`${styles.textBlock}`}>
                <h4 className="">Сотрудничество с нами – это просто!</h4>
                <div className={`${styles.feedback} grid-col grid-col-12`}>
                  <p className={`${styles.feedbackTitle} grid-col grid-col-6`}>
                    Свяжитесь с нами и начните сотрудничество
                  </p>
                  <form
                    className="grid-col grid-col-12 xl-grid-col-6"
                    onSubmit={handleSubmit}
                  >
                    {errors.general && (
                      <p className={styles.error}>{errors.general}</p>
                    )}
                    {successMessage && (
                      <p className={styles.success}>{successMessage}</p>
                    )}
                    <div className={styles.formUserDataInputs}>
                      <Input
                        label="Ваше Имя"
                        name="ownerName"
                        value={formData.ownerName}
                        onChange={handleChange}
                        inputStyle={{ background: "#1d1d1d" }}
                        errorMessage={errors.ownerName}
                      />
                      <Input
                        label="Ваше email"
                        name="ownerEmail"
                        value={formData.ownerEmail}
                        onChange={handleChange}
                        inputStyle={{ background: "#1d1d1d" }}
                        errorMessage={errors.ownerEmail}
                      />
                    </div>
                    <div
                      className={`${styles.formUserCarsDataInputsContainer} mb-2`}
                    >
                      <p>Укажите информацию вашего авто</p>
                      <div className="grid-row">
                        <div className="grid-col grid-col-6 ps-0">
                          <Input
                            label="Марка"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            inputStyle={{ background: "#1d1d1d" }}
                            errorMessage={errors.name}
                          />
                        </div>
                        <div className="grid-col grid-col-6 pe-0">
                          <Input
                            label="Цвет"
                            name="color"
                            value={formData.color}
                            onChange={handleChange}
                            inputStyle={{ background: "#1d1d1d" }}
                            errorMessage={errors.color}
                          />
                        </div>
                      </div>
                      <div className="grid-col p-0">
                        <Input
                          label="Номер"
                          name="number"
                          value={formData.number}
                          onChange={handleChange}
                          inputStyle={{ background: "#1d1d1d" }}
                          errorMessage={errors.number}
                        />
                      </div>
                    </div>
                    <div className="grid-row">
                      <PrimaryButton text="Отправить" />
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Partnership;
