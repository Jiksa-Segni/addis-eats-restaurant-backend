import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsIn, IsInt, IsOptional, IsString, Min, ValidateNested } from 'class-validator';

export class OrderItemDto {
  @ApiProperty() @IsString() id!: string;
  @ApiProperty() @IsInt() @Min(1) qty!: number;
}

export class CreateOrderDto {
  @ApiProperty({ example: 'bole' }) @IsString() area!: string;
  @ApiProperty({ type: [OrderItemDto] }) @IsArray() @ValidateNested({ each: true }) @Type(() => OrderItemDto) items!: OrderItemDto[];
  @ApiPropertyOptional() @IsOptional() @IsString() instructions?: string;
}

export class OrderFilterDto {
  @ApiPropertyOptional({ enum: ['pending', 'preparing', 'delivering', 'delivered'] })
  @IsOptional()
  @IsIn(['pending', 'preparing', 'delivering', 'delivered'])
  status?: 'pending' | 'preparing' | 'delivering' | 'delivered';

  @ApiPropertyOptional({ enum: ['bole', 'kazanchis', 'megenagna', 'gerji', 'old-airport', 'piassa', 'summit'] })
  @IsOptional()
  @IsIn(['bole', 'kazanchis', 'megenagna', 'gerji', 'old-airport', 'piassa', 'summit'])
  area?: string;
}

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: ['pending', 'preparing', 'delivering', 'delivered'] })
  @IsIn(['pending', 'preparing', 'delivering', 'delivered'])
  status!: 'pending' | 'preparing' | 'delivering' | 'delivered';
}
