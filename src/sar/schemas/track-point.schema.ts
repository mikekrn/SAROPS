import { Schema } from 'mongoose';
import { TrackPoint } from '../interfaces/track-point.interface';

const finiteNumberValidator = {
  message: '{PATH} must be a finite number',
  validator: (value: number): boolean => Number.isFinite(value),
};

export const TrackPointSchema = new Schema<TrackPoint>(
  {
    sequence: {
      min: 0,
      required: true,
      type: Number,
      validate: {
        message: 'sequence must be an integer',
        validator: Number.isInteger,
      },
    },
    latitude: {
      max: 90,
      min: -90,
      required: true,
      type: Number,
      validate: finiteNumberValidator,
    },
    longitude: {
      max: 180,
      min: -180,
      required: true,
      type: Number,
      validate: finiteNumberValidator,
    },
    altitude: {
      required: false,
      type: Number,
      validate: finiteNumberValidator,
    },
  },
  { _id: false, id: false, strict: 'throw' },
);
