import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { LocalAuthGuard } from './guards/local-auth.guard.js';
import { User } from './decorators/user.decorator.js';
import { JwtRefreshAuthGuard } from './guards/jwt-refresh-auth.guard.js';
import { User as UserEntity } from '../users/entities/user.entity.js';
import { Public } from './decorators/public.decorator.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Public()
  @Post('sign-up')
  async signUp(@Body() createUserDto: CreateUserDto) {
    return this.authService.signUp(createUserDto);
  }

  @Public()
  @UseGuards(LocalAuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('sign-in')
  async signIn(@User() user: UserEntity) {
    const tokens = await this.authService.signIn(user);

    return {
      user: tokens.user,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  @Public()
  @UseGuards(JwtRefreshAuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  async refresh(
    @Body() _refreshTokenDto: RefreshTokenDto,
    @User() user: UserEntity,
  ) {
    const tokens = await this.authService.signIn(user);
    return {
      user: tokens.user,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  @HttpCode(HttpStatus.OK)
  @Post('sign-out')
  async signOut(@User() user: UserEntity) {
    await this.authService.signOut(user.id);
    return { message: 'Successfully signed out' };
  }
}
