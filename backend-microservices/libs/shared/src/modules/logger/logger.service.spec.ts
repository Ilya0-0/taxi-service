import { LoggerService } from './logger.service';
import { Test, TestingModule } from '@nestjs/testing';
import * as winston from 'winston';

jest.mock('winston', () => {
	const mLogger = {
		info: jest.fn(),
		error: jest.fn(),
		warn: jest.fn(),
		debug: jest.fn(),
		verbose: jest.fn(),
	};
	return {
		createLogger: jest.fn(() => mLogger),
		format: {
			combine: jest.fn(),
			timestamp: jest.fn(),
			printf: jest.fn(),
			colorize: jest.fn(),
			json: jest.fn(),
			cli: jest.fn(),
			splat: jest.fn(),
		},
		transports: {
			Console: jest.fn(),
			File: jest.fn(),
		},
	};
});

describe('LoggerService', () => {
	let service: LoggerService;
	let mockWinstonLogger: any;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [LoggerService],
		}).compile();

		service = module.get<LoggerService>(LoggerService);
		mockWinstonLogger = (winston.createLogger as jest.Mock).mock.results[0]
			.value;
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	it('should call logger.info when log() is called', () => {
		const message = 'Test message';
		const context = 'TestContext';

		service.log(message, context);

		expect(mockWinstonLogger.info).toHaveBeenCalledWith(message, { context });
	});

	it('should call logger.error with trace when error() is called', () => {
		const message = 'Error message';
		const trace = 'stack-trace-123';
		const context = 'ErrorContext';

		service.error(message, trace, context);

		expect(mockWinstonLogger.error).toHaveBeenCalledWith(message, {
			trace,
			context,
		});
	});

	it('should call logger.warn when warn() is called', () => {
		const message = 'Warning';
		service.warn(message, 'WarnContext');
		expect(mockWinstonLogger.warn).toHaveBeenCalledWith(message, {
			context: 'WarnContext',
		});
	});

	it('should call logger.debug when debug() is called', () => {
		const message = 'Debug info';
		service.debug(message);
		expect(mockWinstonLogger.debug).toHaveBeenCalledWith(message, {
			context: undefined,
		});
	});
});
