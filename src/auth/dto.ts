import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MinLength } from 'class-validator';

export class SignInDto {
  @ApiProperty({ example: 'Hanna Bekele' })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({ example: '0911234567' })
  @Matches(/^0(?:9|7)[0-9]{8}$/)
  phone!: string;
}

export class AdminLoginDto {
  @ApiProperty({ example: 'admin' })
  @IsString()
  username!: string;

  @ApiProperty({ example: 'addis2024' })
  @IsString()
  password!: string;
}
