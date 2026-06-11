import type {
	TariffsIds,
	TariffsNames,
} from '../common/contracts/enums/tariffs';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export class ColumnNumericTransformer {
	to(data: number): number {
		return data;
	}
	from(data: string): number {
		return parseFloat(data);
	}
}

@Entity('tariffs')
export class Tariff {
	@PrimaryGeneratedColumn()
	id: TariffsIds;

	@Column({
		type: 'varchar',
		nullable: false,
	})
	name: TariffsNames;

	@Column({
		type: 'decimal',
		precision: 10,
		scale: 2,
		nullable: false,
		name: 'min_price',
		transformer: new ColumnNumericTransformer(),
	})
	minPrice: number;

	@Column({
		type: 'decimal',
		precision: 4,
		scale: 2,
		nullable: false,
		name: 'commission_rate',
		transformer: new ColumnNumericTransformer(),
	})
	commissionRate: number;
}
