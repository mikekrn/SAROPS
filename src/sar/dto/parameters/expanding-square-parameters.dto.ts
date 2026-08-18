import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsPositive,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { TurnDirection } from '../../enums/turn-direction.enum';
import { ExpandingSquareParameters } from '../../interfaces/sar-pattern-parameters.interface';
import { TrackPointDto } from '../track-point.dto';

export class ExpandingSquareParametersDto implements ExpandingSquareParameters {
  @ValidateNested()
  @Type(() => TrackPointDto)
  readonly initialPoint!: TrackPointDto;

  @IsNumber({ allowInfinity: false, allowNaN: false })
  @Min(0)
  @Max(359.9)
  readonly initialCourse!: number;

  @IsEnum(TurnDirection)
  readonly turnDirection!: TurnDirection;

  @IsNumber({ allowInfinity: false, allowNaN: false })
  @IsPositive()
  readonly initialLegLengthNm!: number;

  @IsNumber({ allowInfinity: false, allowNaN: false })
  @IsPositive()
  readonly legSpacingNm!: number;

  @IsInt()
  @IsPositive()
  readonly numberOfLegs!: number;
}
