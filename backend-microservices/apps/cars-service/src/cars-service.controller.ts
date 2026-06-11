import { CarsService } from './cars-service.service';
import { Car, UserRoleId } from '@app/shared';
import { CreateCarDto } from '@app/shared/dtos';
import { Controller, Inject } from '@nestjs/common';
import {
	ClientProxy,
	EventPattern,
	MessagePattern,
	Payload,
} from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { DataSource } from 'typeorm';

@Controller()
export class CarsController {
	constructor(
		private readonly dataSource: DataSource,
		private readonly carsService: CarsService,
		@Inject('USERS_CLIENT') private readonly usersClient: ClientProxy
	) {}

	@MessagePattern({ cmd: 'create_car' })
	async createCar(@Payload() data: CreateCarDto): Promise<Car> {
		return await this.carsService.createCar(data);
	}

	@MessagePattern({ cmd: 'get_car_by_id' })
	async getCarById(@Payload() id: number): Promise<Car> {
		return await this.carsService.getCarById(id);
	}

	@MessagePattern({ cmd: 'get_car_by_driver_id' })
	async getCarByDriverId(@Payload() driverId: number): Promise<Car> {
		return await this.carsService.getCarByDriverId(driverId);
	}

	@MessagePattern({ cmd: 'delete_car' })
	async deleteCar(@Payload() id: number): Promise<{ success: boolean }> {
		return await this.carsService.deleteCar(id);
	}

	@EventPattern('feedback_accepted')
	async handleFeedbackAccepted(@Payload() data: CreateCarDto) {
		const queryRunner = this.dataSource.createQueryRunner();
		await queryRunner.connect();
		await queryRunner.startTransaction();

		try {
			await queryRunner.manager.save(Car, { ...data });

			await firstValueFrom(
				this.usersClient.send(
					{ cmd: 'put_user_role' },
					{ userId: data.driverId, roleId: UserRoleId.Driver }
				)
			);

			await queryRunner.commitTransaction();
		} catch (error) {
			await queryRunner.rollbackTransaction();
			throw error;
		} finally {
			await queryRunner.release();
		}
	}
}
