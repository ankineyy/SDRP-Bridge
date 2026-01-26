import { IsString, IsOptional, IsEmail } from 'class-validator';

export class UpdateCartDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  region_id?: string;

  @IsOptional()
  @IsString()
  country_code?: string;

  @IsOptional()
  @IsString()
  sales_channel_id?: string;
}
