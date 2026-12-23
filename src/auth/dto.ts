import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class SignInDto {
  @ApiProperty({ example: 'Hanna Bekele' })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({ example: '0911234567' })
  @Matches(/^0(?:9|7)[0-9]{8}$/)
  phone!: string;

  @ApiPropertyOptional({ description: 'Optional customer password; stored only as a bcrypt hash' })
  @IsOptional()
  @IsString()
  @MinLength(8)
  password?: string;
}

export class AdminLoginDto {
  @ApiProperty({ example: 'admin' })
  @IsString()
  username!: string;

  @ApiProperty({ example: 'addis2024' })
  @IsString()
  password!: string;
}
