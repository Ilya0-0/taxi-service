import { Feedback } from './feedbacks.entity';
import {
	Column,
	Entity,
	JoinColumn,
	OneToOne,
	PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('pending_cars')
export class PendingCar {
	@PrimaryGeneratedColumn()
	id: number;

	@Column({
		type: 'varchar',
		nullable: false,
	})
	color: string;

	@Column({
		type: 'varchar',
		nullable: false,
		unique: true,
	})
	number: string;

	@Column({
		type: 'varchar',
		nullable: true,
	})
	name: string;

	@OneToOne(() => Feedback, (feedback) => feedback.pendingCar, {
		cascade: true,
		onDelete: 'CASCADE',
	})
	@JoinColumn({ name: 'feedback_id' })
	feedback!: Feedback;
}
