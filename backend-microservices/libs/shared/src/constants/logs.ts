export const AppLogs = {
  SIGN_IN_UNKNOWN_USER_FAILED: (login: string) =>
    `Failed login attempt for unknown user: ${login}`,

  SIGN_IN_USER_FAILED: (login: string) =>
    `Failed login attempt for user: ${login}`,

  SIGN_IN_USER_SUCCESS: (id: number) => `User ${id} logged in successfully`,

  SIGN_UP_FAILED: (login: string) =>
    `Failed registration attempt for an already existing user: ${login}`,

  SIGN_UP_SUCCESS: (id: number) => `User ${id} registred in successfully`,

  SIGN_OUT_USER_SUCCESS: (id: number) => `User ${id} logout in successfully`,

  USER_NOT_FOUND: (id: number) => `User ${id} not found`,

  USER_NOT_FOUND_FOR_FEEDBACK: (id: number) =>
    `User on this feedback ${id} not found`,

  USER_FOUND: (id: number) => `User ${id} has been retrieved`,

  CANNOT_UPDATE_USER_ROLE: (userId: number, roleId: number) =>
    `Can'not updated new roleId: ${roleId} for User ${userId}`,

  CURRENT_PASSWORD_INCORRECT: (userId: number) =>
    `Current password incorrect. UserId: ${userId}`,

  CAR_NOT_FOUND: (id: number) => `Car ${id} not found`,

  TARIFF_NOT_FOUND: (id: number) => `Tariff ${id} not found`,

  TARIFF_NOT_FOUND_TO_DELETE: (tariffId: number, userId: number) =>
    `Tariff ${tariffId} not found to delete. UserId: ${userId}`,

  FEEDBACK_NOT_FOUND: (id: number) => `Feedback ${id} not found`,

  FEEDBACK_CREATING_ERROR: (data: any) => `Can't create feedback ${data}`,

  ORDER_NOT_FOUND: (id: number) => `Order ${id} not found`,

  ACCEPTING_ORDER_CONFLICT: (userId: number) =>
    `Only drivers can accept orders. UserId: ${userId}`,

  ORDER_ALREADY_CREATED_OR_TAKEN: (userId: number) =>
    `Order not found or already taken. UserId: ${userId}`,

  ORDER_NOT_EXISTS_TO_COMPLETE: (userId: number) =>
    `Order not exists to complete. UserId: ${userId}`,

  ORDER_NOT_EXISTS_TO_CANCEL: (userId: number) =>
    `Order not exists to cancel. UserId: ${userId}`,

  ORDER_DELETING_CONFLICT: (userId: number) =>
    `Order not found or not deletable (already in progress). UserId: ${userId}`,

  UNAUTHORIZED_TO_CANCEL_ORDER: (userId: number) =>
    `You are not authorized to cancel this order. UserId: ${userId}`,

  UNAUTHORIZED_TO_COMPLETE_ORDER: (userId: number) =>
    `You are not authorized to complete this order. userId: ${userId}`,

  PENDING_CAR_NOT_FOUND: (feedbackId: number) =>
    `Pending car on this feedback ${feedbackId} not found`,

  COMMENT_NOT_FOUND: (id: number) => `Comment ${id} not found`,

  COMMENT_ALREADY_EXISTS: (id: number) =>
    `Comment on this order ${id} already exists`,

  NOT_ENOUGH_RIGHTS_TO_GET_ORDER_HISTORY: (userId: number) =>
    `Not enough rights to get order history. UserID: ${userId}`,
};
