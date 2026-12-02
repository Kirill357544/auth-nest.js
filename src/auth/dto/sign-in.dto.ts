import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class SignInDto {
  @IsEmail(undefined, {
    message: 'Invalid email',
  })
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
