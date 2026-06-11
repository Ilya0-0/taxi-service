import { AuthService } from './auth-service.service';
import { AuthInputDto } from '@app/shared/dtos/auth';
import { Body, Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class AuthController {
	constructor(private readonly authService: AuthService) {}

	@MessagePattern({ cmd: 'login' })
	async signIn(@Body() @Payload() authData: AuthInputDto) {
		return await this.authService.signIn(authData);
	}

	@MessagePattern({ cmd: 'signup' })
	async signUp(@Body() @Payload() authData: AuthInputDto) {
		return this.authService.signUp(authData);
	}

	@MessagePattern({ cmd: 'logout' })
	async logout(@Payload() userId: number) {
		await this.authService.logout(userId);
		return { success: true };
	}

	@MessagePattern({ cmd: 'refresh' })
	async refreshToken(@Payload() userId: number) {
		return await this.authService.generateTokens(userId);
	}

	@MessagePattern({ cmd: 'refresh_user_session' })
	async refreshSession(@Payload() data: { userId: number }) {
		return await this.authService.generateTokens(data.userId);
	}
}
