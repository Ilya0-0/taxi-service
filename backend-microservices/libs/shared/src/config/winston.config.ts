import { format, transports } from 'winston';

export const winstonConfig = {
	transports: [
		new transports.File({
			filename: 'logs/error.log',
			level: 'error',
			format: format.combine(format.timestamp(), format.json()),
		}),
		new transports.File({
			filename: 'logs/combined.log',
			format: format.combine(format.timestamp(), format.json()),
		}),
		new transports.Console({
			format: format.combine(
				format.cli(),
				format.splat(),
				format.timestamp(),
				format.printf((info) => {
					return `${info.timesxtamp as string} ${info.level}: ${info.message as string}`;
				})
			),
		}),
	],
};
