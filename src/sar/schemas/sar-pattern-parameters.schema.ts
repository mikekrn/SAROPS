import { Schema } from 'mongoose';
import { TurnDirection } from '../enums/turn-direction.enum';
import { TrackPoint } from '../interfaces/track-point.interface';
import { TrackPointSchema } from './track-point.schema';

export interface SarPatternParametersPersistence {
  readonly initialPoint: TrackPoint;
  readonly initialCourse: number;
  readonly turnDirection: TurnDirection;
  readonly initialLegLengthNm?: number;
  readonly legLengthNm?: number;
  readonly legSpacingNm?: number;
  readonly numberOfLegs?: number;
  readonly radiusNm?: number;
  readonly numberOfSectors?: number;
}

const finiteNumberValidator = {
  message: '{PATH} must be a finite number',
  validator: (value: number): boolean => Number.isFinite(value),
};

const positiveNumberDefinition = {
  min: Number.MIN_VALUE,
  required: false,
  type: Number,
  validate: finiteNumberValidator,
} as const;

const positiveIntegerDefinition = {
  min: 1,
  required: false,
  type: Number,
  validate: {
    message: '{PATH} must be an integer',
    validator: Number.isInteger,
  },
} as const;

export const SarPatternParametersSchema =
  new Schema<SarPatternParametersPersistence>(
    {
      initialPoint: { required: true, type: TrackPointSchema },
      initialCourse: {
        max: 359.9,
        min: 0,
        required: true,
        type: Number,
        validate: finiteNumberValidator,
      },
      turnDirection: {
        enum: Object.values(TurnDirection),
        required: true,
        type: String,
      },
      initialLegLengthNm: positiveNumberDefinition,
      legLengthNm: positiveNumberDefinition,
      legSpacingNm: positiveNumberDefinition,
      numberOfLegs: positiveIntegerDefinition,
      radiusNm: positiveNumberDefinition,
      numberOfSectors: positiveIntegerDefinition,
    },
    { _id: false, id: false, strict: 'throw' },
  );
