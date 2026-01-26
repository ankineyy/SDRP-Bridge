import { IsString, IsNumber, IsOptional, Min, IsObject } from 'class-validator';

export class AddLineItemDto {
  @IsString()
  variant_id: string;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
