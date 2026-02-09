import { IsNotEmpty, IsString, ValidateNested, IsNumber, IsArray } from "class-validator";
import { Type } from "class-transformer";

export class GoodsReceiptItemDto {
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
    quantity: number;

    @IsNumber()
    @IsNotEmpty()
    price: number;
}

export class GoodsReceiptSummaryDto {
    @IsNumber()
    @IsNotEmpty()
    total: number;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => GoodsReceiptItemDto)
    items: GoodsReceiptItemDto[];
}

export class CreateGoodsReceiptDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsNotEmpty()
    type: string;

    @ValidateNested()
    @Type(() => GoodsReceiptSummaryDto)
    summary: GoodsReceiptSummaryDto;
}
    