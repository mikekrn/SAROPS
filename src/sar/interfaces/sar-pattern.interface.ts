import { SarPatternType } from '../enums/sar-pattern-type.enum';
import {
  CreepingLineParameters,
  ExpandingSquareParameters,
  ParallelTrackParameters,
  SectorSearchParameters,
} from './sar-pattern-parameters.interface';
import { TrackPoint } from './track-point.interface';

interface SarPatternBase<TPatternType extends SarPatternType, TParameters> {
  readonly id: string;
  readonly name: string;
  readonly patternType: TPatternType;
  readonly creationDate: string;
  readonly updatedDate: string;
  readonly description: string;
  readonly parameters: TParameters;
  readonly trackPoints: readonly TrackPoint[];
}

export type ExpandingSquarePattern = SarPatternBase<
  SarPatternType.EXPANDING_SQUARE,
  ExpandingSquareParameters
>;

export type SectorSearchPattern = SarPatternBase<
  SarPatternType.SECTOR_SEARCH,
  SectorSearchParameters
>;

export type ParallelTrackPattern = SarPatternBase<
  SarPatternType.PARALLEL_TRACK,
  ParallelTrackParameters
>;

export type CreepingLinePattern = SarPatternBase<
  SarPatternType.CREEPING_LINE,
  CreepingLineParameters
>;

export type SarPattern =
  | ExpandingSquarePattern
  | SectorSearchPattern
  | ParallelTrackPattern
  | CreepingLinePattern;
