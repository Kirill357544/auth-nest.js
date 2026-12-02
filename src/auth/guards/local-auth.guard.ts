import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';
import { isObservable, lastValueFrom } from 'rxjs';
import { SignInDto } from '../dto/sign-in.dto.js';
import { SignInValidationPipe } from '../pipes/sign-in-validation.pipe.js';

@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {
  constructor(private readonly signInValidationPipe: SignInValidationPipe) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    request.body = await this.signInValidationPipe.transform(request.body, {
      type: 'body',
      metatype: SignInDto,
    });

    const result = super.canActivate(context);

    return isObservable(result)
      ? await lastValueFrom(result)
      : await result;
  }
}
