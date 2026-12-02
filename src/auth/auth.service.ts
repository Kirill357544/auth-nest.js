import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare, genSalt, hash } from 'bcryptjs';
import { UsersService } from '../users/users.service.js';
import { TokenPayloadType } from './types.js';
import { User } from '../users/entities/user.entity.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) { }

  async signUp(createUserDto: CreateUserDto) {
    const user = await this.usersService.getByEmail(createUserDto.email);

    if (user) {
      throw new ConflictException('Email is already registered');
    }

    return this.usersService.create(createUserDto);
  }

  async signIn(signInDto: User) {
    const expirationMs = Number(this.configService.getOrThrow('JWT_ACCESS_TOKEN_EXPIRATION_MS'));
    const refreshExpirationMs = Number(this.configService.getOrThrow('JWT_REFRESH_TOKEN_EXPIRATION_MS'));

    const tokenPayload: TokenPayloadType = { id: signInDto.id };

    const accessToken = this.jwtService.sign(tokenPayload, {
      secret: this.configService.getOrThrow('JWT_ACCESS_TOKEN_SECRET'),
      expiresIn: expirationMs / 1000,
    });

    const refreshToken = this.jwtService.sign(tokenPayload, {
      secret: this.configService.getOrThrow('JWT_REFRESH_TOKEN_SECRET'),
      expiresIn: refreshExpirationMs / 1000,
    });

    const user: UserResponseDto = {
      id: signInDto.id,
      email: signInDto.email,
      firstName: signInDto.firstName,
      lastName: signInDto.lastName,
    };

    await this.usersService.update(
      user.id,
      { refreshToken: await hash(refreshToken, await genSalt()) },
    );

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  async signOut(userId: number) {
    await this.usersService.update(userId, { refreshToken: null });
  }

  async verifyUser(email: string, password: string) {
    const user = await this.usersService.getByEmail(email);

    if (!user) {
      throw new UnauthorizedException();
    }

    const authenticated = await compare(password, user.password);

    if (!authenticated) {
      throw new UnauthorizedException();
    }

    return user;
  }

  async verifyRefreshToken(refreshToken: string, userId: number) {
    const user = await this.usersService.getById(userId);

    if (!user?.refreshToken) {
      throw new UnauthorizedException();
    }

    const refreshTokenMatches = await compare(
      refreshToken,
      user.refreshToken,
    );

    if (!refreshTokenMatches) {
      throw new UnauthorizedException();
    }

    return user;
  }
}
