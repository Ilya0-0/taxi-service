import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Input from "components/Input/Input";
import PrimaryButton from "components/PrimaryButton/PrimaryButton";
import SecondButton from "components/SecondButton/SecondButton";
import { UserRound } from "lucide-react";
import useUserStore from "../../store/userStore";
import PostService from "../../API/PostService";
import styles from "./Profile.module.scss";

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

const Profile = () => {
  const location = useLocation();
  const { user, updateUser } = useUserStore();

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
  });

  const [errors, setErrors] = useState({
    fullName: "",
    phone: "",
    general: "",
  });

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "", general: "" }));
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = { fullName: "", phone: "", general: "" };

    if (!formData.fullName.trim()) {
      newErrors.fullName = "ФИО обязательно";
      isValid = false;
    }
    if (!formData.phone.trim()) {
      newErrors.phone = "Телефон обязателен";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({ fullName: "", phone: "", general: "" });
    setSuccessMessage("");

    if (!validateForm()) {
      return;
    }

    const data = {
      fullName: formData.fullName,
      phone: formData.phone,
    };

    try {
      await PostService.updateUserDetails(data);
      updateUser({ ...user, fullName: data.fullName, phone: data.phone });
      setSuccessMessage("Данные успешно обновлены!");
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        general:
          error.message || "Ошибка при обновлении данных. Попробуйте снова.",
      }));
    }
  };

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
        <div
          className={`${styles.configurateContainer} grid-row grid-col-12 sm-grid-col-8 xl-grid-col-4`}
        >
          {errors.general && <p className={styles.error}>{errors.general}</p>}
          <form onSubmit={handleSubmit} className={`grid-col grid-col-12`}>
            <Input
              label="фио"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              errorMessage={errors.fullName}
            />
            <Input
              label="телефон"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              errorMessage={errors.phone}
            />
            {errors.general && <p className={styles.error}>{errors.general}</p>}
            {successMessage && (
              <p className={styles.success}>{successMessage}</p>
            )}
            <div className={`${styles.btnContainer} grid-row grid-col-12`}>
              <div className="grid-col grid-col-12 xxl-grid-col-6">
                <PrimaryButton text="Сохранить" />
              </div>
              <div className="grid-col grid-col-12 xxl-grid-col-6">
                <Link to="/taxi_okey/password_changing">
                  <SecondButton text="Сменить пароль" />
                </Link>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
