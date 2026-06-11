export interface ITariffPerformanceRaw {
	tariff_name: string;
	orders_count: string | number;
	avg_price: string;
	avg_distance: string;
	avg_commission_rate: string;
	completed_count: string | number;
}

export interface IOrderVolumeTrendRaw {
	date: Date | string;
	orders_count: string | number;
}

export interface IOrdersByTariffRaw {
	tariff_name: string;
	orders_count: string | number;
	avg_price: string;
}

export interface IStatusDistributionRaw {
	status: string;
	count: string | number;
}

export interface ICancellationReasonRaw {
	reason: string;
	count: string | number;
}

export interface IOrdersRevenueTrendRaw {
	date: string | Date;
	orders_count: string | number;
	revenue: string;
}
