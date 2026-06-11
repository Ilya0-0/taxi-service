import React, { useEffect, useState } from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import ChartTitle from "../ChartTitle";

import styles from "./styles.module.scss";
import PrimaryButton from "components/PrimaryButton/PrimaryButton";

const PERIODS = [
  { label: "7 дней", value: 7 },
  { label: "14 дней", value: 14 },
  { label: "30 дней", value: 30 },
  { label: "90 дней", value: 90 },
];

export const processTrendData = (rawData) => {
  return rawData.map((item) => {
    if (!item.date) return item;

    const dateObj = new Date(item.date);
    const formattedDate = dateObj.toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
    });

    return {
      ...item,
      date: formattedDate,
      ordersCount: Number(item.orders_count),
      revenue: Number(item.revenue),
    };
  });
};

const RevenueAndOrdersChart = ({ trendData, onPeriodChange, activePeriod }) => {
  return (
    <div className={styles.chartContainer}>
      <div className={styles.chartHeader}>
        <ChartTitle
          title={`Динамика заказов и общей выручки (за ${activePeriod} дней)`}
        />
        <div className={styles.periodButtons}>
          {PERIODS.map((period) => (
            <PrimaryButton
              key={period.value}
              text={period.label}
              className={styles.periodBtn}
              onClick={() => onPeriodChange(period.value)}
            />
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={trendData}
          className={styles.lables}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="date" />

          <YAxis
            yAxisId="revenue"
            label={{
              value: "Выручка, BYN",
              angle: -90,
              position: "insideLeft",
            }}
            tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
          />

          <YAxis
            yAxisId="orders"
            orientation="right"
            label={{
              value: "Заказы, шт",
              angle: 90,
              position: "insideRight",
            }}
          />

          <Tooltip />
          <Legend />

          <Bar
            yAxisId="revenue"
            dataKey="revenue"
            name="Общая выручка"
            fill="#8884d8"
          />

          <Line
            yAxisId="orders"
            type="monotone"
            dataKey="orders_count"
            name="Количество заказов"
            stroke="#82ca9d"
            strokeWidth={2}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RevenueAndOrdersChart;
