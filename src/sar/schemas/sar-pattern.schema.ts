import { Schema } from 'mongoose';
import { SarPatternType } from '../enums/sar-pattern-type.enum';
import { TrackPoint } from '../interfaces/track-point.interface';
import {
  SarPatternParametersPersistence,
  SarPatternParametersSchema,
} from './sar-pattern-parameters.schema';
import { TrackPointSchema } from './track-point.schema';

export const SAR_PATTERN_MODEL_NAME = 'SarPatternDocument';

export interface SarPatternPersistence {
  readonly id: string;
  readonly name: string;
  readonly patternType: SarPatternType;
  readonly creationDate: Date;
  readonly updatedDate: Date;
  readonly description: string;
  readonly parameters: SarPatternParametersPersistence;
  readonly trackPoints: readonly TrackPoint[];
}

const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

function parametersMatchPatternType(
  patternType: SarPatternType,
  parameters: SarPatternParametersPersistence,
): boolean {
  switch (patternType) {
    case SarPatternType.EXPANDING_SQUARE:
      return (
        parameters.initialLegLengthNm !== undefined &&
        parameters.legSpacingNm !== undefined &&
        parameters.numberOfLegs !== undefined &&
        parameters.legLengthNm === undefined &&
        parameters.radiusNm === undefined &&
        parameters.numberOfSectors === undefined
      );
    case SarPatternType.SECTOR_SEARCH:
      return (
        parameters.radiusNm !== undefined &&
        parameters.numberOfSectors !== undefined &&
        parameters.initialLegLengthNm === undefined &&
        parameters.legLengthNm === undefined &&
        parameters.legSpacingNm === undefined &&
        parameters.numberOfLegs === undefined
      );
    case SarPatternType.PARALLEL_TRACK:
    case SarPatternType.CREEPING_LINE:
      return (
        parameters.legLengthNm !== undefined &&
        parameters.legSpacingNm !== undefined &&
        parameters.numberOfLegs !== undefined &&
        parameters.initialLegLengthNm === undefined &&
        parameters.radiusNm === undefined &&
        parameters.numberOfSectors === undefined
      );
  }
}

export const SarPatternSchema = new Schema<SarPatternPersistence>(
  {
    id: {
      index: true,
      match: UUID_V4_PATTERN,
      required: true,
      type: String,
      unique: true,
    },
    name: { required: true, type: String },
    patternType: {
      enum: Object.values(SarPatternType),
      index: true,
      required: true,
      type: String,
    },
    creationDate: { required: true, type: Date },
    updatedDate: { required: true, type: Date },
    description: { required: true, type: String },
    parameters: {
      required: true,
      type: SarPatternParametersSchema,
      validate: {
        message: 'parameters do not match patternType',
        validator: function (
          this: SarPatternPersistence,
          parameters: SarPatternParametersPersistence,
        ): boolean {
          return parametersMatchPatternType(this.patternType, parameters);
        },
      },
    },
    trackPoints: {
      required: true,
      type: [TrackPointSchema],
      validate: {
        message: 'trackPoints must contain at least one point',
        validator: (trackPoints: readonly TrackPoint[]): boolean =>
          trackPoints.length > 0,
      },
    },
  },
  {
    collection: 'sarPatterns',
    minimize: false,
    strict: 'throw',
    versionKey: false,
  },
);
