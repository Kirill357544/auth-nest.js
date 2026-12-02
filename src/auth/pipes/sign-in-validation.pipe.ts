import { Injectable, ValidationPipe } from '@nestjs/common';

@Injectable()
export class SignInValidationPipe extends ValidationPipe {
  constructor() {
    super({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    });
  }
}
