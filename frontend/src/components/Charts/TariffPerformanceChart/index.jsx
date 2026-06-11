import React, { useState } from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import ChartTitle from "../ChartTitle";
import styles from "./styles.module.scss";

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff7300", "#a4de6c"];

export const processTariffPerformanceData = (rawData) => {
  if (!rawData || rawData.length === 0) return [];

  const metrics = [
    { key: "orders_count", name: "Популярность (кол-во)" },
    { key: "avg_price", name: "Средняя Цена (BYN)" },
    { key: "avg_distance", name: "Среднее Расстояние (км)" },
    { key: "completion_rate", name: "CR (%)" },
    { key: "avg_commission_rate", name: "Комиссия (%)", invert: true },
  ];

  const minMax = {};
  metrics.forEach((m) => {
    const values = rawData.map((item) => item[m.key]);
    minMax[m.key] = {
      max: Math.max(...values),
      min: Math.min(...values),
      range: Math.max(...values) - Math.min(...values),
    };
  });

  const chartData = metrics.map((metric) => {
    const subject = {
      subject: metric.name,
      fullMark: 1.0,
    };

    const { min, max, range } = minMax[metric.key];

    rawData.forEach((item) => {
      const rawValue = item[metric.key];
      let normalizedValue;

      if (range === 0) {
        normalizedValue = rawValue > 0 ? 1.0 : 0;
      } else {
        normalizedValue = (rawValue - min) / range;

        if (metric.invert) {
          normalizedValue = 1 - normalizedValue;
        }
      }

      subject[item.tariff_name] = normalizedValue;
    });

    return subject;
  });

  return chartData;
};

const TariffPerformanceChart = ({ data }) => {
  const [activeTariff, setActiveTariff] = useState(null);

  const tariffs =
    data.length > 0
      ? Object.keys(data[0]).filter(
          (key) => key !== "subject" && key !== "fullMark",
        )
      : [];

  const colors = Object.fromEntries(
    tariffs.map((tariff, i) => [tariff, COLORS[i % COLORS.length]]),
  );

  const handleLegendMouseEnter = (e) => {
    setActiveTariff(e.dataKey);
  };

  const handleLegendMouseLeave = () => {
    setActiveTariff(null);
  };

  const getOpacity = (tariffName) => {
    if (activeTariff && activeTariff !== tariffName) {
      return 0.1;
    }
    return 0.6;
  };

  return (
    <div className={styles.chartContainer}>
      <ChartTitle title="Сравнение Производительности Тарифов (Нормированные метрики)" />
      <ResponsiveContainer width="100%" className={styles.lables}>
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke="#ccc" />

          <PolarAngleAxis dataKey="subject" />

          <PolarRadiusAxis angle={90} domain={[0, 1]} />

          {tariffs.map((tariff) => (
            <Radar
              key={tariff}
              name={tariff}
              dataKey={tariff}
              stroke={colors[tariff]}
              fill={colors[tariff]}
              animationDuration={500}
              fillOpacity={getOpacity(tariff)}
            />
          ))}

          <Legend
            onMouseEnter={handleLegendMouseEnter}
            onMouseLeave={handleLegendMouseLeave}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TariffPerformanceChart;
