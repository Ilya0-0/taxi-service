import { Order } from './order.entity';
import {
	Column,
	Entity,
	JoinColumn,
	OneToOne,
	PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('comments')
export class Comment {
	@PrimaryGeneratedColumn()
	id: number;

	@Column({ name: 'order_id', nullable: false })
	orderId: number;

	@Column({ name: 'order_date', type: 'timestamp', nullable: false })
	orderDate: Date;

	@Column({ name: 'text_comment', type: 'varchar', nullable: false })
	textComment: string;

	@OneToOne(() => Order, (order: Order) => order.comment)
	@JoinColumn({ name: 'order_id' })
	order: Order;
}
