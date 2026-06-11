import {
  AppErrors,
  extractRefreshTokenFromCookies,
  JwtPayload,
  RequestWithCookies,
} from '@app/shared';
import authConfig from '@app/shared/config/auth.config';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { type Cache } from 'cache-manager';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    @Inject(authConfig.KEY)
    private authCfg: ConfigType<typeof authConfig>,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        extractRefreshTokenFromCookies,
      ]),
      ignoreExpiration: false,
      secretOrKey: authCfg.refreshSecret,
      passReqToCallback: true,
    });
  }

  async validate(req: RequestWithCookies, payload: JwtPayload) {
    const userId = payload.sub;
    const refreshTokenFromCookie = extractRefreshTokenFromCookies(req);
    const savedToken = await this.cacheManager.get(`auth::refresh_u${userId}`);

    if (!savedToken || savedToken !== refreshTokenFromCookie) {
      throw new UnauthorizedException(AppErrors.INVALID_SEESION);
    }

    return { id: userId, role: payload.role };
  }
}
