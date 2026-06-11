import { Role } from './role.entity';
import { Exclude } from 'class-transformer';
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('users')
export class User {
	@PrimaryGeneratedColumn()
	id: number;

	@Column({ name: 'full_name', nullable: true })
	fullName: string;

	@Column()
	@Exclude()
	password: string;

	@Column({ unique: true })
	email: string;

	@Column({ nullable: true })
	phone: string;

	@Column({ name: 'role_id' })
	roleId: number;

	@ManyToOne(() => Role)
	@JoinColumn({ name: 'role_id' })
	role: Role;
}
