import { OrderStatus } from '../common';
import { Comment } from './comment.entity';
import { ColumnNumericTransformer } from './tariffs.entity';
import { User } from './user.entity';
import { Exclude } from 'class-transformer';
import {
	Column,
	Entity,
	Index,
	OneToOne,
	PrimaryGeneratedColumn,
} from 'typeorm';

Index('idx_orders_tariff_name', ['tariffName']);
@Index('idx_orders_status_date', ['orderStatus', 'orderDate'])
@Index('idx_orders_canceled_reason', ['cancellationReason'], {
	where: `order_status = 'canceled' AND cancellation_reason IS NOT NULL`,
})
@Entity('orders')
export class Order {
	@PrimaryGeneratedColumn()
	id: number;

	@Exclude()
	@Column({ name: 'customer_id', nullable: false })
	@Index('idx_orders_customer_id')
	customerId: number;
	customer?: User;

	@Exclude()
	@Column({ name: 'driver_id', nullable: true })
	driverId: number;
	driver?: User;

	@Column({ name: 'address_start', nullable: false })
	addressStart: string;

	@Column({ name: 'address_finish', nullable: false })
	addressFinish: string;

	@Column({ type: 'float', nullable: false })
	distance: number;

	@Column({ name: 'order_date', type: 'timestamp', nullable: false })
	orderDate: Date;

	@Column({ name: 'tariff_id', nullable: false })
	tariffId: number;

	@Column({ name: 'tariff_name', type: 'varchar' })
	tariffName: string;

	@Column({
		type: 'decimal',
		precision: 10,
		scale: 2,
		name: 'tariff_min_price',
		transformer: new ColumnNumericTransformer(),
	})
	tariffMinPrice: number;

	@Column({
		type: 'decimal',
		precision: 4,
		scale: 2,
		name: 'tariff_commission_rate',
		transformer: new ColumnNumericTransformer(),
	})
	tariffCommissionRate: number;

	@Column({
		type: 'decimal',
		precision: 10,
		scale: 2,
		nullable: false,
	})
	price: string;

	@Column({
		name: 'order_status',
		type: 'varchar',
		nullable: false,
		default: OrderStatus.Waiting,
		enum: OrderStatus,
	})
	orderStatus: string;

	@Column({ name: 'cancellation_reason', type: 'varchar', nullable: true })
	cancellationReason: string;

	@OneToOne(() => Comment, (comment: Comment): Order => comment.order)
	comment: Comment;
}
