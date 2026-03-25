import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { jwtConstants } from './constants';
import { UsersService } from '../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private readonly usersService: UsersService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: jwtConstants.secret,
        });
    }

    async validate(payload: any) {
        const user =
            (payload?.sub && await this.usersService.findById(payload.sub)) ||
            (payload?.username && await this.usersService.findOne(payload.username));

        if (!user) {
            throw new UnauthorizedException('User no longer exists');
        }

        return {
            userId: user.id,
            username: user.username,
            role: user.role,
            displayName: user.displayName,
        };
    }
}
