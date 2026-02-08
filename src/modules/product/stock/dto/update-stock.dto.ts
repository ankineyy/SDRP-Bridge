import { IsNotEmpty, IsString, ValidateNested, IsNumber } from "class-validator";
import { StockLocationLevelUpdate } from "../../../../common/interfaces";
import { Type } from "class-transformer";

export class UpdateStockDto {
    @IsString()
    @IsNotEmpty()
    inventory_level_id: string;

    @IsString()
    @IsNotEmpty()
    inventory_item_id: string;

    @IsString()
    @IsNotEmpty()
    location_id: string;

    @IsString()
    @IsNotEmpty()
    variant_id: string;

    @IsNumber()
    @IsNotEmpty()
    stocked_quantity: number;
}
    