import { UserRole } from '../common';
import { User } from './user.entity';
import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';

@Entity('roles')
export class Role {
	@PrimaryColumn()
	id: number;

	@Column({ name: 'role_name', type: 'varchar', enum: UserRole })
	roleName: UserRole;

	@OneToMany(() => User, (user): Role => user.role)
	users: User[];
}
