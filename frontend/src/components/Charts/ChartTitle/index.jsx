import styles from "./styles.module.scss";

const ChartTitle = ({ title }) => {
  return <p className={styles.chartTitle}>{title}</p>;
};

export default ChartTitle;
