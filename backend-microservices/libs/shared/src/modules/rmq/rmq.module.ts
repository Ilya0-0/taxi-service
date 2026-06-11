import { DynamicModule, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({})
export class RmqModule {
	static registerRmq(
		serviceName: string,
		queueName: string,
		queueArguments: Record<string, any> = {}
	): DynamicModule {
		return {
			module: RmqModule,
			imports: [
				ClientsModule.registerAsync([
					{
						name: serviceName,
						useFactory: (configService: ConfigService) => ({
							transport: Transport.RMQ,
							options: {
								urls: [configService.get('RABBITMQ_URL') as string],
								queue: queueName,
								queueOptions: {
									durable: true,
									arguments: queueArguments,
								},
							},
						}),
						inject: [ConfigService],
					},
				]),
			],
			exports: [ClientsModule],
		};
	}
}
