export const AppErrors = {
  FETCH_ERROR: 'Error fetching',
  DELETE_ERROR: 'Error deleting',
  INVALID_LOGIN_OR_PASSWORD: 'Invalid login or password',
  USER_ALREADY_EXISTS: 'User already exist',
  USER_NOT_FOUND: 'User not found',
  CURRENT_PASSWORD_INCORRECT: 'Current password incorrect',
  FEEDBACK_NOT_FOUND: 'Feedback not found',
  FEEDBACK_ERROR_CREATE: 'Error creating feedback',
  ROLE_NOT_FOUND: 'Role not found',
  ORDER_NOT_FOUND_ERROR: 'Order not found',
  ORDER_ALREADY_EXISTS: 'Order already exists',
  ORDER_DELETING_CONFLICT:
    'Order not found or not deletable (already in progress)',
  ACCEPTING_ORDER_CONFLICT: 'Only drivers can accept orders',
  UNAUTHORIZED_TO_COMPLETE_ORDER:
    'You are not authorized to complete this order',
  UNAUTHORIZED_TO_CANCEL_ORDER: 'You are not authorized to cancel this order',
  NOT_ENOUGH_DATA_TO_CREATE_ORDER:
    'Set your name and phone nums to create order',
  ORDER_ALREADY_CREATED_OR_TAKEN: 'Order not found or already taken',
  ORDER_ALREADY_COMPLETED: 'Order already is completed',
  INVALID_STATUS_TO_COMPLETE_ORDER:
    'Order cannot be fullfiled. Incorrect current order status',
  COMMENT_NOT_FOUND_ERROR: 'Comment not found',
  COMMENT_ALREADY_EXISTS: 'Comment on this order already exists',
  TARIFFS_NOT_FOUND: 'Tarrifs not found',
  PENDING_CAR_NOT_FOUND_FOR_FEEDBACK: 'Pending car not found for this feedback',
  USER_NOT_FOUND_FOR_FEEDBACK: 'User not found for this feedback',
  DRIVER_ROLE_NOT_FOUND: 'Driver role not found',
  TARIFF_ALREADY_EXISTS: 'A tariff with this name already exists',
  CARS_NOT_FOUND: (id: number) => `Car with ID ${id} not found`,
  CARS_FOR_DRIVER_NOT_FOUND: (driverid: number) =>
    `Car for driver ID ${driverid} not found`,
  CAR_ALREADY_EXISTS: (carNumber: string) =>
    `Car with num ${carNumber} already exists`,
  UNAUTHORIZED: 'Unauthorized',
  NOT_ENOUGH_RIGHTS: 'Not enough rights',

  MISSING_ACCESS_TOKEN_LIFETIME: 'ACCESS_TOKEN_LIFETIME is missed',
  MISSING_REFRESH_TOKEN_LIFETIME: 'REFRESH_TOKEN_LIFETIME is missed',
  MISSING_JWT_CONFIG: 'Missing required env for JWT configuration',
  INVALID_TTL_FORMAT: 'Invalid TTL string format',
  INVALID_SEESION: 'Session expired or revoked',

  UNSUPPORTED_TIME_POSTFIX: (postfix: string) =>
    `Unsupported time postfix: ${postfix}`,
};
