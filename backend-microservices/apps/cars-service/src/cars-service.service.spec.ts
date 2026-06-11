import { CarsService } from './cars-service.service';
import { Car, LoggerService } from '@app/shared';
import { createMockCar } from '@app/shared/test-utils/factories';
import { MockRepository } from '@app/shared/test-utils/mockRepository';
import { RpcException } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

describe('CarsService', () => {
	let service: CarsService;
	let carsRepository: MockRepository<Car>;

	const mockLogger = {
		log: jest.fn(),
		error: jest.fn(),
		warn: jest.fn(),
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				CarsService,
				{
					provide: getRepositoryToken(Car),
					useFactory: () => ({
						findOne: jest.fn(),
						create: jest.fn(),
						save: jest.fn(),
						remove: jest.fn(),
					}),
				},
				{ provide: LoggerService, useValue: mockLogger },
			],
		}).compile();

		service = module.get<CarsService>(CarsService);
		carsRepository = module.get(getRepositoryToken(Car));
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	describe('getCarByDriverId', () => {
		it('should return a car if driver has one', async () => {
			const mockCar = createMockCar({ driverId: 55 });
			carsRepository.findOne?.mockResolvedValue(mockCar);

			const result = await service.getCarByDriverId(55);

			expect(carsRepository.findOne).toHaveBeenCalledWith({
				where: { driverId: 55 },
			});
			expect(result).toEqual(mockCar);
		});

		it('should throw RpcException if no car found for driver', async () => {
			carsRepository.findOne?.mockResolvedValue(null);

			await expect(service.getCarByDriverId(999)).rejects.toThrow(RpcException);
		});
	});

	describe('createCar', () => {
		it('should create and save a new car if it does not exist', async () => {
			const carData = { number: 'A777AA77', color: 'White' };
			const mockCar = createMockCar(carData);

			carsRepository.findOne?.mockResolvedValue(null);
			carsRepository.create?.mockReturnValue(mockCar);
			carsRepository.save?.mockResolvedValue(mockCar);

			const result = await service.createCar(carData);

			expect(carsRepository.create).toHaveBeenCalledWith(carData);
			expect(carsRepository.save).toHaveBeenCalledWith(mockCar);
			expect(result).toEqual(mockCar);
		});

		it('should return existing car if number is already registered', async () => {
			const existingCar = createMockCar({ number: 'B111BB11' });
			carsRepository.findOne?.mockResolvedValue(existingCar);

			const result = await service.createCar({ number: 'B111BB11' });

			expect(carsRepository.save).not.toHaveBeenCalled();
			expect(mockLogger.log).toHaveBeenCalled();
			expect(result).toEqual(existingCar);
		});
	});

	describe('deleteCar', () => {
		it('should remove car if it exists', async () => {
			const mockCar = createMockCar({ id: 10 });
			carsRepository.findOne?.mockResolvedValue(mockCar);
			carsRepository.remove?.mockResolvedValue(mockCar);

			const result = await service.deleteCar(10);

			expect(carsRepository.remove).toHaveBeenCalledWith(mockCar);
			expect(result.success).toBe(true);
		});

		it('should throw NotFound if car to delete does not exist', async () => {
			carsRepository.findOne?.mockResolvedValue(null);

			await expect(service.deleteCar(404)).rejects.toThrow(RpcException);
			expect(mockLogger.warn).toHaveBeenCalled();
		});
	});
});
