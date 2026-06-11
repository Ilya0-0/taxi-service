import { JwtPayload, ReqUser, UserRoleId } from '@app/shared';
import authConfig from '@app/shared/config/auth.config';
import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class AccessTokenStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    @Inject(authConfig.KEY)
    private authCfg: ConfigType<typeof authConfig>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: authCfg.accessSecret,
    });
  }

  validate(payload: JwtPayload): ReqUser {
    return { id: payload.sub, role: UserRoleId[payload.role] };
  }
}
