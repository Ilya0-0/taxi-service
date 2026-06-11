import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import ChartTitle from "../ChartTitle";

import styles from "./styles.module.scss";

export const processStatusData = (rawData) => {
  const statusData = rawData.statusDistribution || [];

  const totalOrders = statusData.reduce((sum, item) => sum + item.count, 0);

  const completedItem = statusData.find((item) => item.status === "completed");
  const completionRate =
    totalOrders > 0 && completedItem
      ? ((completedItem.count / totalOrders) * 100).toFixed(1)
      : "0.0";

  const getColor = (status) => {
    switch (status) {
      case "completed":
        return "#82ca9d";
      case "canceled":
        return "#ff7300";
      case "pending":
        return "#8884d8";
      case "waiting":
        return "#ffc658";
      default:
        return "#cccccc";
    }
  };

  const chartData = statusData.map((item) => ({
    name: item.status,
    value: Number(item.count),
    fill: getColor(item.status),
  }));

  return {
    chartData,
    cancellationReasons: rawData.cancellationReasons || [],
    completionRate,
  };
};

const OrderStatusChart = ({ data }) => {
  const { chartData, completionRate } = data;

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0];
      const total = chartData.reduce((sum, entry) => sum + entry.value, 0);
      const percent = ((item.value / total) * 100).toFixed(1);

      return (
        <div
          style={{
            backgroundColor: "#2b2b2b",
            padding: "5px",
            border: "1px solid #ccc",
          }}
        >
          <p>{`${item.name}: ${item.value} шт`}</p>
          <p>{`Процент: ${percent}%`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className={styles.chartContainer}>
      <ChartTitle
        title={`Распределение заказов по статусам. CR: ${completionRate}%`}
      />
      <ResponsiveContainer className={styles.lables} width="100%" height={350}>
        <PieChart margin={{ top: 0, right: 5, left: 5, bottom: 0 }}>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={120}
            fill="#8884d8"
            labelLine={false}
            label={({ name, percent }) =>
              `${name} ${(percent * 100).toFixed(0)}%`
            }
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip chartData={chartData} />} />
          <Legend layout="horizontal" align="center" verticalAlign="bottom" />
        </PieChart>
      </ResponsiveContainer>

      {data.cancellationReasons.length > 0 && (
        <div
          style={{
            marginTop: "20px",
            padding: "10px",
            borderTop: "1px solid #eee",
          }}
        >
          <p>Топ-5 причин отмены:</p>
          <ul className={styles.reasonList}>
            {data.cancellationReasons.map((item, index) => (
              <li key={index}>{`${item.reason} (${item.count} шт)`}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default OrderStatusChart;
