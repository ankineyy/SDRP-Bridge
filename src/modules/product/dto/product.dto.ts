import { IsNotEmpty, IsString } from "class-validator";

export class VariantAvailabilityDto {
    @IsString()
    @IsNotEmpty()
    variant_id: string;

    @IsString()
    @IsNotEmpty()
    sales_channel_id: string;
}
