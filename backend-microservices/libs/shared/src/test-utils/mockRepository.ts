import { ObjectLiteral, Repository } from 'typeorm';

export type MockRepository<T extends ObjectLiteral = any> = {
	[K in keyof Repository<T>]?: Repository<T>[K] extends (...args: any[]) => any
		? jest.Mock<ReturnType<Repository<T>[K]>, Parameters<Repository<T>[K]>>
		: Repository<T>[K];
};

export const mockQueryRunner = {
	connect: jest.fn(),
	startTransaction: jest.fn(),
	commitTransaction: jest.fn(),
	rollbackTransaction: jest.fn(),
	release: jest.fn(),
	manager: {
		findOne: jest.fn(),
		save: jest.fn(),
		create: jest.fn(),
		remove: jest.fn(),
	},
};

export const mockDataSource = {
	createQueryRunner: jest.fn(() => mockQueryRunner),
};

export const mockQueryBuilder = {
	select: jest.fn().mockReturnThis(),
	where: jest.fn().mockReturnThis(),
	andWhere: jest.fn().mockReturnThis(),
	groupBy: jest.fn().mockReturnThis(),
	orderBy: jest.fn().mockReturnThis(),
	limit: jest.fn().mockReturnThis(),
	getRawMany: jest.fn(),
};
