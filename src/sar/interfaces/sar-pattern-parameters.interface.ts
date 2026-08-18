import { TurnDirection } from '../enums/turn-direction.enum';
import { TrackPoint } from './track-point.interface';

export interface ExpandingSquareParameters {
  readonly initialPoint: TrackPoint;
  readonly initialCourse: number;
  readonly turnDirection: TurnDirection;
  readonly initialLegLengthNm: number;
  readonly legSpacingNm: number;
  readonly numberOfLegs: number;
}

export interface SectorSearchParameters {
  readonly initialPoint: TrackPoint;
  readonly initialCourse: number;
  readonly turnDirection: TurnDirection;
  readonly radiusNm: number;
  readonly numberOfSectors: number;
}

export interface ParallelTrackParameters {
  readonly initialPoint: TrackPoint;
  readonly initialCourse: number;
  readonly turnDirection: TurnDirection;
  readonly legLengthNm: number;
  readonly legSpacingNm: number;
  readonly numberOfLegs: number;
}

export interface CreepingLineParameters {
  readonly initialPoint: TrackPoint;
  readonly initialCourse: number;
  readonly turnDirection: TurnDirection;
  readonly legLengthNm: number;
  readonly legSpacingNm: number;
  readonly numberOfLegs: number;
}

export type SarPatternParameters =
  | ExpandingSquareParameters
  | SectorSearchParameters
  | ParallelTrackParameters
  | CreepingLineParameters;
