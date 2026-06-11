import PostService from "API/PostService";
import OrdersByTariffChart, {
  processTariffData,
} from "components/Charts/OrdersByTariffChart";
import OrderStatusChart, {
  processStatusData,
} from "components/Charts/OrderStatusChart";
import OrderVolumeChart, {
  processOrderVolumeData,
} from "components/Charts/OrderVolumeChart";
import RevenueAndOrdersChart, {
  processTrendData,
} from "components/Charts/RevenueAndOrdersChart";
import TariffPerformanceChart, {
  processTariffPerformanceData,
} from "components/Charts/TariffPerformanceChart";
import DataFetcherWrapper from "components/DataFetcherWrapper";

export const charts = [
  // {
  //   key: "RevenueAndOrdersChart",
  //   chart: (
  //     <DataFetcherWrapper
  //       fetchCallback={() => PostService.getOrdersRevenueTrend()}
  //       dataProcessor={processTrendData}
  //     >
  //       {(data) => <RevenueAndOrdersChart trendData={data} />}
  //     </DataFetcherWrapper>
  //   ),
  // },
  {
    key: "OrderStatusChart",
    chart: (
      <DataFetcherWrapper
        fetchCallback={() => PostService.getOrderStatusDistribution()}
        dataProcessor={processStatusData}
      >
        {(data) => <OrderStatusChart data={data} />}
      </DataFetcherWrapper>
    ),
  },
  {
    key: "OrdersByTariffChart",
    chart: (
      <DataFetcherWrapper
        fetchCallback={() => PostService.getOrderStatsByTariffs()}
        dataProcessor={processTariffData}
      >
        {(data) => <OrdersByTariffChart data={data} />}
      </DataFetcherWrapper>
    ),
  },
  {
    key: "OrderVolumeChart",
    chart: (
      <DataFetcherWrapper
        fetchCallback={() => PostService.getOrderVolumeTrend()}
        dataProcessor={processOrderVolumeData}
      >
        {(data) => <OrderVolumeChart data={data} />}
      </DataFetcherWrapper>
    ),
  },
  {
    key: "TariffPerformanceChart",
    chart: (
      <DataFetcherWrapper
        fetchCallback={() => PostService.getPerformanceTariffs()}
        dataProcessor={processTariffPerformanceData}
      >
        {(data) => <TariffPerformanceChart data={data} />}
      </DataFetcherWrapper>
    ),
  },
];
