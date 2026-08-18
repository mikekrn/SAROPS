import { IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';
import { TrackPoint } from '../interfaces/track-point.interface';

export class TrackPointDto implements TrackPoint {
  @IsInt()
  @Min(0)
  readonly sequence!: number;

  @IsNumber({ allowInfinity: false, allowNaN: false })
  @Min(-90)
  @Max(90)
  readonly latitude!: number;

  @IsNumber({ allowInfinity: false, allowNaN: false })
  @Min(-180)
  @Max(180)
  readonly longitude!: number;

  @IsOptional()
  @IsNumber({ allowInfinity: false, allowNaN: false })
  readonly altitude?: number;
}
