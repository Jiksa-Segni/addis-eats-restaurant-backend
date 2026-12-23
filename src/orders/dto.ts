import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class OrderItemDto {
  @ApiProperty() @IsString() id!: string;
  @ApiProperty() @IsInt() @Min(1) qty!: number;
}

export class CreateOrderDto {
  @ApiProperty({ example: 'bole' }) @IsString() area!: string;
  @ApiProperty({ type: [OrderItemDto] }) @IsArray() items!: OrderItemDto[];
  @ApiPropertyOptional() @IsOptional() @IsString() instructions?: string;
}

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: ['pending', 'preparing', 'delivering', 'delivered'] })
  @IsIn(['pending', 'preparing', 'delivering', 'delivered'])
  status!: 'pending' | 'preparing' | 'delivering' | 'delivered';
}
