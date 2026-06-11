import { useState } from "react";
import { ChartNoAxesCombined } from "lucide-react";
import { charts } from "./config";
import styles from "./styles.module.scss";
import PostService from "API/PostService";
import DataFetcherWrapper from "components/DataFetcherWrapper";
import RevenueAndOrdersChart, {
  processTrendData,
} from "components/Charts/RevenueAndOrdersChart";

const StatsAnaliticsPage = () => {
  const [period, setPeriod] = useState(30);

  return (
    <div className="grid-container h-100 p-0 d-flex">
      <div className={`${styles.container} h-100 grid-row`}>
        <div className="grid-col h-100 grid-col-12">
          <section className={styles.page}>
            <h2 className={styles.pageTitle}>
              <ChartNoAxesCombined size={36} strokeWidth={1.2} />
              Статистика и аналитика
            </h2>
            <div className={`${styles.pageBody} grid-col p-0 grid-col-12`}>
              <div className={styles.scrollBar}>
                <div className={styles.chartWrapper}>
                  <article className={styles.chart}>
                    <DataFetcherWrapper
                      key={period}
                      fetchCallback={() =>
                        PostService.getOrdersRevenueTrend(period)
                      }
                      dataProcessor={processTrendData}
                    >
                      {(data) => (
                        <RevenueAndOrdersChart
                          trendData={data}
                          onPeriodChange={setPeriod}
                          activePeriod={period}
                        />
                      )}
                    </DataFetcherWrapper>
                  </article>

                  {charts.map(({ chart, key }) => {
                    return (
                      <article className={styles.chart} key={key}>
                        {chart}
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default StatsAnaliticsPage;
