import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import ChartTitle from "../ChartTitle";

import styles from "./styles.module.scss";

export const processOrderVolumeData = (rawData) => {
  if (!rawData || rawData.length === 0) {
    return [];
  }
  const dateMap = new Map();
  rawData.forEach((item) => {
    const dateObj = new Date(item.date);
    const day = dateObj.getDate().toString().padStart(2, "0");
    const month = (dateObj.getMonth() + 1).toString().padStart(2, "0");
    const formattedDate = `${day}.${month}`;

    dateMap.set(formattedDate, Number(item.orders_count));
  });

  const startDate = new Date(rawData[0].date);
  const endDate = new Date(rawData[rawData.length - 1].date);

  const filledData = [];

  for (let d = startDate; d <= endDate; d.setDate(d.getDate() + 1)) {
    const day = d.getDate().toString().padStart(2, "0");
    const month = (d.getMonth() + 1).toString().padStart(2, "0");
    const formattedDate = `${day}.${month}`;

    filledData.push({
      date: formattedDate,
      orders_count: dateMap.get(formattedDate) || 0,
    });
  }

  return filledData;
};
const OrderVolumeChart = ({ data }) => {
  return (
    <div className={styles.chartContainer}>
      <ChartTitle title="Динамика объема заказов" />
      <ResponsiveContainer className={styles.lables} width="100%" height={350}>
        <LineChart
          className={styles.dataColor}
          data={data}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="date" />

          <YAxis tickFormatter={(value) => Math.round(value)} />

          <Tooltip />

          <Line
            type="monotone"
            dataKey="orders_count"
            stroke="#8884d8"
            activeDot={{ r: 8 }}
            name="Заказы"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default OrderVolumeChart;
