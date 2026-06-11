import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('cars')
export class Car {
	@PrimaryGeneratedColumn()
	id: number;

	@Column({ type: 'varchar', nullable: false })
	color: string;

	@Column({ type: 'varchar', nullable: false, unique: true })
	number: string;

	@Column({ type: 'varchar', nullable: true })
	name: string;

	@Column({ name: 'driver_id', nullable: false, unique: true })
	driverId: number;
}
