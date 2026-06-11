import {
	Column,
	CreateDateColumn,
	Entity,
	Index,
	PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('outbox')
export class Outbox {
	@PrimaryGeneratedColumn()
	id: number;

	@Column()
	type: string;

	@Column({ type: 'jsonb' })
	payload: any;

	@CreateDateColumn()
	createdAt: Date;

	@Column({ default: false })
	@Index()
	processed: boolean;
}
