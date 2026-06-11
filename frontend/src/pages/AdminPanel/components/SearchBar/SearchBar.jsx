import React from "react";
import Input from "components/Input/Input";
import styles from "./SearchBar.module.scss";
import SecondButton from "components/SecondButton/SecondButton";

const SearchBar = () => {
  return (
    <div className={`${styles.searchBar}`}>
      <Input label="Поиск" />
      <SecondButton text="Найти" />
    </div>
  );
};

export default SearchBar;
