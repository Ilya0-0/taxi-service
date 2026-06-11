import React, { useState } from "react";
import Input from "components/Input/Input";
import PrimaryButton from "components/PrimaryButton/PrimaryButton";
import PostService from "../../API/PostService";
import styles from "./ChangePassword.module.scss";

const ChangePassword = () => {
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
  });

  const [errors, setErrors] = useState({
    currentPassword: "",
    newPassword: "",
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
      currentPassword: "",
      newPassword: "",
      general: "",
    };

    if (!formData.currentPassword.trim()) {
      newErrors.currentPassword = "Старый пароль обязателен";
      isValid = false;
    }
    if (!formData.newPassword.trim()) {
      newErrors.newPassword = "Новый пароль обязателен";
      isValid = false;
    } else if (formData.newPassword.length < 6) {
      newErrors.newPassword =
        "Новый пароль должен содержать минимум 6 символов";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({ currentPassword: "", newPassword: "", general: "" });
    setSuccessMessage("");

    if (!validateForm()) {
      return;
    }

    const data = {
      currentPassword: formData.currentPassword,
      newPassword: formData.newPassword,
    };

    try {
      await PostService.changePassword(data);
      setSuccessMessage("Пароль успешно изменен!");
      setFormData({
        currentPassword: "",
        newPassword: "",
      });
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        general:
          error.message ||
          "Ошибка при изменении пароля. Проверьте старый пароль или попробуйте снова.",
      }));
    }
  };

  return (
    <div className="grid-container d-flex justify-content-center">
      <div
        className={`${styles.container} grid-col grid-col-12 sm-grid-col-8 lg-grid-col-6 xl-grid-col-4`}
      >
        <form className={styles.form} onSubmit={handleSubmit}>
          <h1 className={styles.form_title}>Смена пароля</h1>
          {errors.general && <p className={styles.error}>{errors.general}</p>}
          {successMessage && <p className={styles.success}>{successMessage}</p>}
          <div className={styles.inputsContainer}>
            <Input
              label="старый пароль"
              name="currentPassword"
              type="password"
              value={formData.currentPassword}
              onChange={handleChange}
              errorMessage={errors.currentPassword}
            />
            <Input
              label="новый пароль"
              name="newPassword"
              type="password"
              value={formData.newPassword}
              onChange={handleChange}
              errorMessage={errors.newPassword}
            />
          </div>
          <div className={`${styles.buttonsContainer}`}>
            <PrimaryButton text="Сохранить" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
