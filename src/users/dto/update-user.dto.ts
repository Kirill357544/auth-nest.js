import { PartialType } from '@nestjs/mapped-types';
import { IsString, ValidateIf } from 'class-validator';
import { CreateUserDto } from './create-user.dto.js';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ValidateIf((_object, value) => value !== null)
  @IsString()
  refreshToken: string | null;
}
