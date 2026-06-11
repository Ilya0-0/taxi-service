import { IS_PUBLIC_ROUTE } from '@app/shared/constants';
import { SetMetadata } from '@nestjs/common';

export const PublicRoute = () => SetMetadata(IS_PUBLIC_ROUTE, true);
