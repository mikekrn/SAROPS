import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsString,
  ValidateNested,
} from 'class-validator';
import { SarPatternType } from '../enums/sar-pattern-type.enum';
import { TrackPointDto } from './track-point.dto';

export class CreateSarPatternDto {
  @IsString()
  @IsNotEmpty()
  readonly name!: string;

  @IsEnum(SarPatternType)
  readonly patternType!: SarPatternType;

  @IsString()
  @IsNotEmpty()
  readonly description!: string;

  @IsObject()
  readonly parameters!: Record<string, unknown>;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => TrackPointDto)
  readonly trackPoints!: readonly TrackPointDto[];
}
