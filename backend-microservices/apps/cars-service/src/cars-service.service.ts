import { AppErrors, Car, LoggerService } from '@app/shared';
import { HttpStatus, Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices/exceptions/rpc-exception';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class CarsService {
	constructor(
		@InjectRepository(Car)
		private readonly carsRepository: Repository<Car>,
		private readonly logger: LoggerService
	) {}

	async getCarById(id: number): Promise<Car> {
		const car = await this.carsRepository.findOne({
			where: { id },
		});

		if (!car) {
			this.logger.error(`Car with ID ${id} not found`);
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.CARS_NOT_FOUND(id),
			});
		}

		return car;
	}

	async getCarByDriverId(driverId: number): Promise<Car> {
		const car = await this.carsRepository.findOne({
			where: { driverId },
		});

		if (!car) {
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.CARS_FOR_DRIVER_NOT_FOUND(driverId),
			});
		}

		return car;
	}

	async createCar(data: Partial<Car>): Promise<Car> {
		if (data.number) {
			const existingCar = await this.carsRepository.findOne({
				where: { number: data.number },
			});

			if (existingCar) {
				this.logger.log(AppErrors.CAR_ALREADY_EXISTS(data.number));
				return existingCar;
			}
		}

		const car = this.carsRepository.create(data);
		return await this.carsRepository.save(car);
	}

	async deleteCar(id: number): Promise<{ success: boolean }> {
		const car = await this.carsRepository.findOne({ where: { id } });

		if (!car) {
			this.logger.warn(`Attempt to delete non-existing car with ID: ${id}`);
			throw new RpcException({
				message: `Car with ID ${id} not found`,
				status: HttpStatus.NOT_FOUND,
			});
		}

		await this.carsRepository.remove(car);
		this.logger.log(`Car with ID ${id} successfully deleted`);
		return { success: true };
	}
}
