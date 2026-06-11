import {
	Car,
	Feedback,
	Order,
	PendingCar,
	PublicRoute,
	RefreshTokenGuard,
	type RequestWithUser,
	Tariff,
	User,
} from '@app/shared';
import cookieConfig, {
	REFRESH_COOKIE_KEY,
} from '@app/shared/config/cookie.config';
import {
	AuthInputDto,
	CancelOrderDto,
	CreateCarDto,
	CreateCommentDto,
	CreateOrderDto,
	CreateTariffDto,
	GetCommentsWithDetailsDto,
	GetFeedbacksDto,
	UpdatePendingCarDto,
	UpdateTariffDto,
} from '@app/shared/dtos';
import {
	CreateFeedbackDto,
	PinFeedbackDto,
} from '@app/shared/dtos/createFeedback';
import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	HttpStatus,
	Inject,
	Param,
	ParseIntPipe,
	Patch,
	Post,
	Put,
	Query,
	Req,
	Res,
	UseGuards,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ChangePasswordDto } from 'apps/users-service/src/dtos/changePasswordDto';
import { createUserDto } from 'apps/users-service/src/dtos/createUserDto';
import { GetUsersDto } from 'apps/users-service/src/dtos/getUser.dto';
import { UpdateUserDetailsDto } from 'apps/users-service/src/dtos/updateUserDetailsDto';
import { UpdateUserRoleDto } from 'apps/users-service/src/dtos/UpdateUserRoleDto';
import type { Response } from 'express';
import { firstValueFrom } from 'rxjs';

@Controller()
export class GatewayController {
	constructor(
		@Inject(cookieConfig.KEY)
		private cookieCfg: ConfigType<typeof cookieConfig>,
		@Inject('CARS_CLIENT') private readonly carsClient: ClientProxy,
		@Inject('AUTH_CLIENT') private readonly authClient: ClientProxy,
		@Inject('USERS_CLIENT') private readonly usersClient: ClientProxy,
		@Inject('ORDERS_SERVICE') private readonly ordersClient: ClientProxy,
		@Inject('TARIFFS_CLIENT') private readonly tariffsClient: ClientProxy,
		@Inject('FEEDBACK_SERVICE') private readonly feedbackClient: ClientProxy
	) {}

	@PublicRoute()
	@Post('auth/login')
	async login(
		@Body() authData: AuthInputDto,
		@Res({ passthrough: true }) res: Response
	) {
		const { accessToken, refreshToken } = await firstValueFrom<{
			accessToken: string;
			refreshToken: string;
		}>(this.authClient.send({ cmd: 'login' }, authData));
		res.cookie(this.cookieCfg.name, refreshToken, this.cookieCfg.options);

		return { accessToken };
	}

	@PublicRoute()
	@Post('auth/signup')
	async signup(@Body() authData: AuthInputDto) {
		return await firstValueFrom<User>(
			this.authClient.send({ cmd: 'signup' }, authData)
		);
	}

	@ApiBearerAuth('accessToken')
	@Post('auth/logout')
	async logout(
		@Req() req: RequestWithUser,
		@Res({ passthrough: true }) res: Response
	) {
		await firstValueFrom<void>(
			this.authClient.send({ cmd: 'logout' }, req.user.id)
		);

		res.clearCookie(REFRESH_COOKIE_KEY, this.cookieCfg.options);
	}

	@ApiBearerAuth('accessToken')
	@PublicRoute()
	@Post('auth/refresh')
	@UseGuards(RefreshTokenGuard)
	async refreshToken(
		@Req() req: RequestWithUser,
		@Res({ passthrough: true }) res: Response
	) {
		const { accessToken, refreshToken: newRefreshToken } =
			await firstValueFrom<{
				accessToken: string;
				refreshToken: string;
			}>(this.authClient.send({ cmd: 'refresh' }, req.user.id));

		res.cookie(this.cookieCfg.name, newRefreshToken, this.cookieCfg.options);

		return { accessToken };
	}

	@ApiBearerAuth('accessToken')
	@Get('tariff')
	// @RequiredUserRoles(UserRole.Administrator)
	// @UseGuards(UserRoleGuard)
	async getAllTariffs() {
		return await firstValueFrom<Tariff[]>(
			this.tariffsClient.send({ cmd: 'get_all_tariffs' }, {})
		);
	}

	@ApiBearerAuth('accessToken')
	@Post('tariff')
	// @RequiredUserRoles(UserRole.Administrator)
	// @UseGuards(UserRoleGuard)
	async createTariff(@Body() dto: CreateTariffDto) {
		return await firstValueFrom<Tariff>(
			this.tariffsClient.send({ cmd: 'create_tariff' }, dto)
		);
	}

	@ApiBearerAuth('accessToken')
	@Patch('tariff/:id')
	// @RequiredUserRoles(UserRole.Administrator)
	// @UseGuards(UserRoleGuard)
	async updateTariff(@Param('id') id: number, @Body() dto: UpdateTariffDto) {
		return await firstValueFrom<Tariff>(
			this.tariffsClient.send({ cmd: 'update_tariff' }, { id, updateDto: dto })
		);
	}

	@ApiBearerAuth('accessToken')
	@Delete('tariff/:id')
	// @RequiredUserRoles(UserRole.Administrator)
	// @UseGuards(UserRoleGuard)
	async deleteTariff(@Req() req: RequestWithUser, @Param('id') id: number) {
		return await firstValueFrom(
			this.tariffsClient.send<void>(
				{ cmd: 'delete_tariff' },
				{ id, userId: req.user.id }
			)
		);
	}

	@ApiBearerAuth('accessToken')
	@Get('tariff/:id')
	@ApiOperation({ summary: 'Получить тариф по ID' })
	async getTariff(@Param('id', ParseIntPipe) id: number) {
		return await firstValueFrom<Tariff>(
			this.tariffsClient.send({ cmd: 'get_tariff_by_id' }, { id })
		);
	}

	@ApiBearerAuth('accessToken')
	@Get('feedback')
	async getAllFeedbacks(@Query() query: GetFeedbacksDto) {
		return await firstValueFrom<Feedback[]>(
			this.feedbackClient.send({ cmd: 'get_all_feedbacks' }, query)
		);
	}

	@ApiBearerAuth('accessToken')
	@Post('feedback')
	async create(@Req() req: RequestWithUser, @Body() dto: CreateFeedbackDto) {
		return await firstValueFrom<Feedback>(
			this.feedbackClient.send(
				{ cmd: 'create_feedback' },
				{ userId: req.user.id, dto }
			)
		);
	}

	@ApiBearerAuth('accessToken')
	@Get('pending-cars')
	@ApiOperation({ summary: 'Список всех машин, ожидающих подтверждения' })
	async getAllPending() {
		return await firstValueFrom<PendingCar>(
			this.feedbackClient.send({ cmd: 'get_all_pending_cars' }, {})
		);
	}

	@ApiBearerAuth('accessToken')
	@Get('pending-cars/:id')
	@ApiOperation({ summary: 'Детальная информация о машине на модерации' })
	async getOnePending(@Param('id') id: number) {
		return await firstValueFrom<PendingCar>(
			this.feedbackClient.send({ cmd: 'get_one_pending_car' }, { id })
		);
	}

	@ApiBearerAuth('accessToken')
	@Patch('pending-cars/:id')
	@ApiOperation({ summary: 'Редактировать данные машины перед аппрувом' })
	async updatePending(
		@Param('id') id: number,
		@Body() updateDto: UpdatePendingCarDto
	) {
		return await firstValueFrom<PendingCar>(
			this.feedbackClient.send({ cmd: 'update_pending_car' }, { id, updateDto })
		);
	}

	@ApiBearerAuth('accessToken')
	@Delete('pending-cars/:id')
	@ApiOperation({ summary: 'Удалить заявку (отклонить модерацию)' })
	async deletePending(@Param('id') id: number) {
		return await firstValueFrom<PendingCar>(
			this.feedbackClient.send({ cmd: 'delete_pending_car' }, { id })
		);
	}

	@ApiBearerAuth('accessToken')
	@Put('feedback/:id/accept')
	async accept(@Param('id', ParseIntPipe) id: number) {
		return await firstValueFrom<{
			status: string;
		}>(this.feedbackClient.send({ cmd: 'accept_feedback' }, { id }));
	}

	@ApiBearerAuth('accessToken')
	@Patch('feedback/:id/pin')
	async pinFeedback(
		@Param('id', ParseIntPipe) id: number,
		@Body() dto: PinFeedbackDto
	) {
		return await firstValueFrom(
			this.feedbackClient.send<number | undefined>(
				{ cmd: 'pin_feedback' },
				{ id, isPinned: dto.isPinned }
			)
		);
	}

	@ApiBearerAuth('accessToken')
	@Delete('feedback/:id')
	@HttpCode(HttpStatus.NO_CONTENT)
	async delete(@Param('id', ParseIntPipe) id: number) {
		await firstValueFrom<boolean>(
			this.feedbackClient.send({ cmd: 'delete_feedback' }, { id })
		);
	}

	// @RequiredUserRoles(UserRole.Administrator)
	@ApiBearerAuth('accessToken')
	@Get('user')
	@ApiOperation({ summary: 'Получить всех пользователей (Admin)' })
	async getAllUsers(@Query() query: GetUsersDto) {
		return await firstValueFrom<{ rows: User[]; count: number }>(
			this.usersClient.send({ cmd: 'get_all_users' }, query)
		);
	}

	@ApiBearerAuth('accessToken')
	@Get('user/me')
	@ApiOperation({ summary: 'Получить данные текущего пользователя' })
	async getMe(@Req() req: RequestWithUser) {
		return await firstValueFrom<User>(
			this.usersClient.send({ cmd: 'get_me' }, req.user.id)
		);
	}

	// @RequiredUserRoles(UserRole.Administrator)
	@ApiBearerAuth('accessToken')
	@Get('user/:id')
	@ApiOperation({ summary: 'Получить пользователя по ID' })
	async getUserById(@Param('id', ParseIntPipe) id: number) {
		return await firstValueFrom<User>(
			this.usersClient.send({ cmd: 'get_user_by_id' }, id)
		);
	}

	// @RequiredUserRoles(UserRole.Administrator)
	@ApiBearerAuth('accessToken')
	@Get('user/email')
	@ApiOperation({ summary: 'Получить пользователя по Email' })
	async getByEmail(@Body() dto: { email: string }) {
		return await firstValueFrom<User>(
			this.usersClient.send({ cmd: 'get_user_by_email' }, dto.email)
		);
	}

	@Post('user')
	@ApiOperation({ summary: 'Создать нового пользователя' })
	async createUser(@Body() dto: createUserDto) {
		return await firstValueFrom<User>(
			this.usersClient.send({ cmd: 'post_user' }, dto)
		);
	}

	@ApiBearerAuth('accessToken')
	@Put('user')
	@ApiOperation({ summary: 'Обновить профиль пользователя' })
	async update(
		@Req() req: RequestWithUser,
		@Body() dto: UpdateUserDetailsDto,
		@Res({ passthrough: true }) res: Response
	) {
		const { message } = await firstValueFrom<{ message: string }>(
			this.usersClient.send(
				{ cmd: 'put_user' },
				{ ...dto, userId: req.user.id }
			)
		);

		const tokens = await firstValueFrom<{
			accessToken: string;
			refreshToken: string;
		}>(
			this.authClient.send(
				{ cmd: 'refresh_user_session' },
				{ userId: req.user.id }
			)
		);

		res.cookie(
			this.cookieCfg.name,
			tokens.refreshToken,
			this.cookieCfg.options
		);

		return {
			message,
			accessToken: tokens.accessToken,
		};
	}

	// @RequiredUserRoles(UserRole.Administrator)
	@ApiBearerAuth('accessToken')
	@Put('user/:id/role')
	@ApiOperation({ summary: 'Изменить роль пользователя (Admin only)' })
	async updateUserRole(
		@Param('id', ParseIntPipe) userId: number,
		@Body() dto: UpdateUserRoleDto
	) {
		return await firstValueFrom<{ message: string }>(
			this.usersClient.send(
				{ cmd: 'put_user_role' },
				{ userId, roleId: dto.roleId }
			)
		);
	}

	@ApiBearerAuth('accessToken')
	@Put('user/password')
	@ApiOperation({ summary: 'Сменить пароль' })
	async changePassword(
		@Req() req: RequestWithUser,
		@Body() dto: ChangePasswordDto
	) {
		return await firstValueFrom<{ message: string }>(
			this.usersClient.send(
				{ cmd: 'put_password' },
				{ ...dto, userId: req.user.id }
			)
		);
	}

	// @RequiredUserRoles(UserRole.Administrator)
	@ApiBearerAuth('accessToken')
	@Delete('user/:id')
	@ApiOperation({ summary: 'Удалить пользователя (Admin)' })
	async remove(@Param('id', ParseIntPipe) id: number) {
		return await firstValueFrom<void>(
			this.usersClient.send({ cmd: 'delete_user_by_id' }, id)
		);
	}

	@ApiBearerAuth('accessToken')
	@Post('car')
	@ApiOperation({ summary: 'Создать новую машину' })
	async createCar(@Body() dto: CreateCarDto) {
		return await firstValueFrom<Car>(
			this.carsClient.send({ cmd: 'create_car' }, dto)
		);
	}

	@ApiBearerAuth('accessToken')
	@Get('car/:id')
	@ApiOperation({ summary: 'Получить машину по ID с данными водителя' })
	async getCarById(@Param('id', ParseIntPipe) id: number) {
		const car = await firstValueFrom<Car>(
			this.carsClient.send({ cmd: 'get_car_by_id' }, id)
		);

		const driver = await firstValueFrom<User>(
			this.usersClient.send({ cmd: 'get_user_by_id' }, car.driverId)
		);

		return { ...car, driver };
	}

	@ApiBearerAuth('accessToken')
	@Get('car/driver/:driverId')
	@ApiOperation({ summary: 'Получить машину по ID водителя' })
	async getCarByDriverId(@Param('driverId', ParseIntPipe) driverId: number) {
		const car = await firstValueFrom<Car>(
			this.carsClient.send({ cmd: 'get_car_by_driver_id' }, driverId)
		);

		const driver = await firstValueFrom<User>(
			this.usersClient.send({ cmd: 'get_user_by_id' }, driverId)
		);

		return { ...car, driver };
	}

	@ApiBearerAuth('accessToken')
	@Delete('car/:id')
	@ApiOperation({ summary: 'Удалить машину' })
	async deleteCar(@Param('id', ParseIntPipe) id: number) {
		return await firstValueFrom(
			this.carsClient.send<{ success: boolean }>({ cmd: 'delete_car' }, id)
		);
	}

	@ApiBearerAuth('accessToken')
	@Post('comment/:orderId')
	@ApiOperation({ summary: 'Создать комментарий к заказу' })
	async createComment(
		@Param('orderId', ParseIntPipe) orderId: number,
		@Body() dto: CreateCommentDto
	) {
		return await firstValueFrom<Comment>(
			this.ordersClient.send({ cmd: 'create_comment' }, { orderId, dto })
		);
	}

	@ApiBearerAuth('accessToken')
	@Get('comment')
	@ApiOperation({ summary: 'Получить все комментарии' })
	async getAllComments(@Query() query: GetCommentsWithDetailsDto) {
		return await firstValueFrom<{ comments: Comment[]; total: number }>(
			this.ordersClient.send({ cmd: 'get_all_comments' }, query)
		);
	}

	@ApiBearerAuth('accessToken')
	@Delete('comment/:id')
	@ApiOperation({ summary: 'Удалить комментарий' })
	async deleteComment(@Param('id', ParseIntPipe) id: number) {
		return await firstValueFrom<void>(
			this.ordersClient.send({ cmd: 'delete_comment' }, id)
		);
	}

	@ApiBearerAuth('accessToken')
	@Get('order/current')
	@ApiOperation({ summary: 'Получить активный заказ текущего пользователя' })
	async getCurrentOrder(@Req() req: RequestWithUser) {
		const { id, role } = req.user;
		return await firstValueFrom<
			| {
					order: Order;
					driver: User | null;
					car: Car | null;
					customer?: undefined;
			  }
			| {
					order: Order;
					customer: User | null;
					driver?: undefined;
					car?: undefined;
			  }
			| null
		>(this.ordersClient.send({ cmd: 'get_current_user_order' }, { id, role }));
	}

	@ApiBearerAuth('accessToken')
	@Get('order/analytics/tariff-performance')
	@ApiOperation({ summary: 'Эффективность тарифов' })
	async getTariffPerformance() {
		return await firstValueFrom<
			{
				tariff_name: string;
				orders_count: number;
				avg_price: number;
				avg_distance: number;
				avg_commission_rate: number;
				completion_rate: number;
			}[]
		>(this.ordersClient.send({ cmd: 'get_tariff_performance' }, {}));
	}

	@ApiBearerAuth('accessToken')
	@Get('order/analytics/volume-trend')
	@ApiOperation({ summary: 'Тренд объема заказов' })
	async getOrderVolumeTrend(
		@Query('days', new ParseIntPipe({ optional: true })) days?: number
	) {
		return await firstValueFrom<
			{
				date: string | Date;
				orders_count: number;
			}[]
		>(this.ordersClient.send({ cmd: 'get_order_volume_trend' }, { days }));
	}

	@ApiBearerAuth('accessToken')
	@Get('order/analytics/by-tariff')
	@ApiOperation({ summary: 'Распределение заказов по тарифам' })
	async getOrdersByTariff() {
		return await firstValueFrom<
			{
				tariff_name: string;
				orders_count: number;
				avg_price: string;
			}[]
		>(this.ordersClient.send({ cmd: 'get_orders_by_tariff' }, {}));
	}

	@ApiBearerAuth('accessToken')
	@Get('order/analytics/distribution')
	@ApiOperation({ summary: 'Общий анализ заказов (статусы)' })
	async getOrderAnalysis() {
		return await firstValueFrom<{
			statusDistribution: {
				status: string;
				count: number;
			}[];
			cancellationReasons: {
				reason: string;
				count: number;
			}[];
		}>(this.ordersClient.send({ cmd: 'get_order_analysis' }, {}));
	}

	@ApiBearerAuth('accessToken')
	@Get('order/analytics/revenue-trend')
	@ApiOperation({ summary: 'Тренд выручки' })
	async getOrdersRevenueTrend(
		@Query('days', new ParseIntPipe({ optional: true })) days?: number
	) {
		return await firstValueFrom<
			{
				date: string | Date;
				orders_count: number;
				revenue: number;
			}[]
		>(this.ordersClient.send({ cmd: 'get_orders_revenue_trend' }, { days }));
	}

	@ApiBearerAuth('accessToken')
	@Get('order/current')
	@ApiOperation({ summary: 'Получить текущий активный заказ пользователя' })
	async getCurrentUserOrder(@Req() req: RequestWithUser) {
		const { id, role } = req.user;

		return await firstValueFrom<
			| {
					order: Order;
					driver: User | null;
					car: Car | null;
					customer?: undefined;
			  }
			| {
					order: Order;
					customer: User | null;
					driver?: undefined;
					car?: undefined;
			  }
			| { order: null }
		>(this.ordersClient.send({ cmd: 'get_current_user_order' }, { id, role }));
	}

	@ApiBearerAuth('accessToken')
	@Get('order/waiting')
	@ApiOperation({
		summary: 'Получить список свободных заказов (для водителей)',
	})
	async getWaitingOrders(
		@Query('page', new ParseIntPipe({ optional: true })) page?: number,
		@Query('limit', new ParseIntPipe({ optional: true })) limit?: number
	) {
		return await firstValueFrom<{
			orders: Order[];
			total: number;
			page: number;
			limit: number;
			hasMore: boolean;
		}>(this.ordersClient.send({ cmd: 'get_waiting_orders' }, { page, limit }));
	}

	@ApiBearerAuth('accessToken')
	@Get('order/history')
	@ApiOperation({ summary: 'Получить историю заказов с комментариями' })
	async getUserOrderHistory(
		@Req() req: RequestWithUser,
		@Query('page', new ParseIntPipe({ optional: true })) page?: number,
		@Query('limit', new ParseIntPipe({ optional: true })) limit?: number
	) {
		return await firstValueFrom<{
			orders: Order[];
			total: number;
			page: number;
			limit: number;
			hasMore: boolean;
		}>(
			this.ordersClient.send(
				{ cmd: 'get_user_order_history' },
				{
					user: req.user,
					page,
					limit,
				}
			)
		);
	}

	@ApiBearerAuth('accessToken')
	@Post('order')
	@ApiOperation({ summary: 'Создать новый заказ' })
	async createOrder(@Req() req: RequestWithUser, @Body() dto: CreateOrderDto) {
		const userId = req.user.id;

		return await firstValueFrom<Order>(
			this.ordersClient.send({ cmd: 'create_order' }, { userId, dto })
		);
	}

	@ApiBearerAuth('accessToken')
	@Delete('order/current')
	@ApiOperation({ summary: 'Удалить текущий заказ (пока он в поиске)' })
	async deleteCurrentOrder(@Req() req: RequestWithUser) {
		const { id, role } = req.user;

		return await firstValueFrom<{
			message: string;
		}>(
			this.ordersClient.send(
				{ cmd: 'delete_current_order' },
				{ userId: id, role }
			)
		);
	}

	@ApiBearerAuth('accessToken')
	@Get('order/:id')
	@ApiOperation({ summary: 'Получить данные заказа по его ID' })
	async getOrderById(@Param('id', ParseIntPipe) id: number) {
		return await firstValueFrom<Order>(
			this.ordersClient.send({ cmd: 'get_order_by_id' }, id)
		);
	}

	@ApiBearerAuth('accessToken')
	@Patch('order/:id/accept')
	@ApiOperation({ summary: 'Водитель принимает заказ в работу' })
	async acceptOrder(@Param('id') id: string, @Req() req: RequestWithUser) {
		return await firstValueFrom<{
			message: string;
		}>(
			this.ordersClient.send(
				{ cmd: 'accept_order' },
				{ id, userId: req.user.id }
			)
		);
	}

	@ApiBearerAuth('accessToken')
	@Patch('order/:id/complete')
	@ApiOperation({ summary: 'Завершить поездку' })
	async completeOrder(@Param('id') id: string, @Req() req: RequestWithUser) {
		return await firstValueFrom<Order>(
			this.ordersClient.send(
				{ cmd: 'complete_order' },
				{ id, userId: req.user.id }
			)
		);
	}

	@ApiBearerAuth('accessToken')
	@Patch('order/:id/cancel')
	@ApiOperation({ summary: 'Отменить заказ' })
	async cancelOrder(
		@Param('id') id: string,
		@Req() req: RequestWithUser,
		@Body() dto: CancelOrderDto
	) {
		return await firstValueFrom<Order>(
			this.ordersClient.send(
				{ cmd: 'cancel_order' },
				{
					id,
					userId: req.user.id,
					reason: dto.reason,
				}
			)
		);
	}
}
