import { PendingCar } from './pendingCar';
import { Column, Entity, OneToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity('feedbacks')
export class Feedback {
	@PrimaryGeneratedColumn()
	id: number;

	@Column({ name: 'user_id', nullable: false })
	userId: number;

	@Column({ name: 'owner_name', type: 'varchar', nullable: false })
	ownerName: string;

	@Column({ name: 'owner_email', type: 'varchar', nullable: false })
	ownerEmail: string;

	@Column({ name: 'feedback_date', type: 'timestamp', nullable: false })
	feedbackDate: Date;

	@OneToOne(() => PendingCar, (car) => car.feedback)
	pendingCar: PendingCar;

	@Column({ name: 'is_pinned', type: 'boolean', default: false })
	isPinned: boolean;
}
