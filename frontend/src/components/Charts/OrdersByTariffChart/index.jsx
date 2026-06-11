import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import ChartTitle from "../ChartTitle";
import styles from "./styles.module.scss";

export const processTariffData = (rawData) => {
  return rawData.map((item) => ({
    ...item,
    orders_count: Number(item.orders_count),
    avg_price: Number(item.avg_price),
  }));
};

const OrdersByTariffChart = ({ data }) => {
  return (
    <div className={styles.chartContainer}>
      <ChartTitle title="Распределение заказов по тарифам и средняя цена" />
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="tariff_name" />
          <YAxis yAxisId="count" tickFormatter={(value) => Math.round(value)} />
          <YAxis yAxisId="price" orientation="right" />
          <Tooltip
            formatter={(value, name, props) => {
              if (name === "orders_count") return [value, "Заказов"];
              if (name === "avg_price") return [`${value} BYN`, "Ср. цена"];
              return value;
            }}
          />
          <Legend />

          <Bar
            yAxisId="count"
            dataKey="orders_count"
            name="Количество заказов"
            fill="#8884d8"
          />

          <Bar
            yAxisId="price"
            dataKey="avg_price"
            name="Средняя цена"
            fill="#ffc658"
            opacity={0.7}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default OrdersByTariffChart;
