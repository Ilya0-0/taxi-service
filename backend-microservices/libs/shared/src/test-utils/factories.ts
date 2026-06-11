import {
	Car,
	Comment,
	Feedback,
	Order,
	OrderStatus,
	Outbox,
	PendingCar,
	Role,
	Tariff,
	User,
	UserRoleId,
} from '@app/shared';
import { faker } from '@faker-js/faker';

export const createMockRole = (overrides: Partial<Role> = {}): Role =>
	({
		id: faker.number.int({ min: 1, max: 10 }),
		roleName: faker.helpers.arrayElement([
			'Customer',
			'Driver',
			'Administrator',
			'Unverified',
		]),
		...overrides,
	}) as Role;

export const createMockUser = (overrides: Partial<User> = {}): User =>
	({
		id: faker.number.int({ min: 1, max: 9999 }),
		email: faker.internet.email(),
		password: faker.internet.password(),
		fullName: faker.person.fullName(),
		phone: faker.phone.number(),
		roleId: UserRoleId.Customer,
		role: createMockRole(),
		...overrides,
	}) as User;

export const createMockCar = (overrides: Partial<Car> = {}): Car =>
	({
		id: faker.number.int({ min: 1, max: 999 }),
		color: faker.color.human(),
		number: faker.vehicle.vrm(),
		name: faker.vehicle.model(),
		driverId: faker.number.int({ min: 1, max: 9999 }),
		...overrides,
	}) as Car;

export const createMockComment = (overrides: Partial<Comment> = {}): Comment =>
	({
		id: faker.number.int({ min: 1, max: 9999 }),
		orderId: faker.number.int({ min: 1, max: 9999 }),
		orderDate: faker.date.recent(),
		textComment: faker.lorem.sentence(),
		...overrides,
	}) as Comment;

export const createMockOrder = (overrides: Partial<Order> = {}): Order => {
	const price = faker.commerce.price({ min: 200, max: 2000 });

	return {
		id: faker.number.int({ min: 1, max: 9999 }),
		customerId: faker.number.int({ min: 1, max: 9999 }),
		driverId: faker.helpers.arrayElement([
			faker.number.int({ min: 1, max: 9999 }),
			null,
		]),
		addressStart: faker.location.streetAddress(),
		addressFinish: faker.location.streetAddress(),
		distance: faker.number.float({ min: 1, max: 50, fractionDigits: 2 }),
		orderDate: faker.date.recent(),
		tariffId: faker.number.int({ min: 1, max: 5 }),
		tariffName: faker.helpers.arrayElement([
			'Economy',
			'Comfort',
			'Childrish',
			'Business',
		]),
		tariffMinPrice: 150,
		tariffCommissionRate: 0.15,
		price: price,
		orderStatus: faker.helpers.enumValue(OrderStatus),
		cancellationReason: null,
		comment: null,
		...overrides,
	} as Order;
};

export const createMockPendingCar = (
	overrides: Partial<PendingCar> = {}
): PendingCar =>
	({
		id: faker.number.int({ min: 1, max: 999 }),
		color: faker.color.human(),
		number: faker.vehicle.vrm(),
		name: faker.vehicle.model(),
		...overrides,
	}) as PendingCar;

export const createMockFeedback = (
	overrides: Partial<Feedback> = {}
): Feedback => {
	const feedback = {
		id: faker.number.int({ min: 1, max: 9999 }),
		userId: faker.number.int({ min: 1, max: 9999 }),
		ownerName: faker.person.fullName(),
		ownerEmail: faker.internet.email(),
		feedbackDate: faker.date.recent(),
		isPinned: faker.datatype.boolean(),
		...overrides,
	} as Feedback;

	return feedback;
};

export const createMockTariff = (overrides: Partial<Tariff> = {}): Tariff =>
	({
		id: faker.number.int({ min: 1, max: 5 }),
		name: faker.helpers.arrayElement([
			'Economy',
			'Comfort',
			'Childrish',
			'Business',
		]),
		minPrice: faker.number.float({ min: 100, max: 500, fractionDigits: 2 }),
		commissionRate: faker.number.float({
			min: 0.1,
			max: 0.3,
			fractionDigits: 2,
		}),
		...overrides,
	}) as Tariff;

export const createMockOutbox = (overrides: Partial<Outbox> = {}): Outbox =>
	({
		id: faker.number.int({ min: 1, max: 1000000 }),
		type: faker.helpers.arrayElement(['feedback_created']),
		payload: {
			feedbackId: faker.number.int({ min: 1, max: 9999 }),
			userId: faker.number.int({ min: 1, max: 9999 }),
			carName: faker.vehicle.model(),
		},
		createdAt: faker.date.past(),
		processed: faker.datatype.boolean(),
		...overrides,
	}) as Outbox;
