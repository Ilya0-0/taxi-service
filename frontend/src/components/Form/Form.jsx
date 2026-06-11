import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Input from "components/Input/Input";
import PrimaryButton from "components/PrimaryButton/PrimaryButton";
import useUserStore from "store/userStore";
import PostService from "../../API/PostService";

import styles from "./Form.module.scss";

const Form = ({ title, hasAccount }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { fetchUser } = useUserStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Пожалуйста, заполните все поля.");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Введите корректный email.");
      return;
    }

    try {
      if (hasAccount) {
        const response = await PostService.login({ email, password });
        localStorage.setItem("accessToken", response.data.accessToken);
        await fetchUser();
        navigate("/taxi_okey/profile");
      } else {
        await PostService.signup({ email, password });
        navigate("/taxi_okey/auth");
      }
    } catch (err) {
      setError(err.message || "Произошла ошибка. Попробуйте снова.");
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h1 className={styles.form_title}>{title}</h1>
      <div className={styles.inputsContainer}>
        <Input
          label="почта"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
        />
        <Input
          label="пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
        />
        {error && <p className={styles.error}>{error}</p>}
      </div>
      <div className={styles.buttonsContainer}>
        <PrimaryButton text="Продолжить" />
        {!hasAccount ? (
          <Link to="/taxi_okey/auth">
            Already have an account? <span>Log in</span>
          </Link>
        ) : (
          <Link to="/taxi_okey/registration">
            No account? <span>Create</span>
          </Link>
        )}
      </div>
    </form>
  );
};

export default Form;
