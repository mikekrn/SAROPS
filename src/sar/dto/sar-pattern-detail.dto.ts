import { SarPatternType } from '../enums/sar-pattern-type.enum';
import { SarPatternParameters } from '../interfaces/sar-pattern-parameters.interface';
import { SarPattern } from '../interfaces/sar-pattern.interface';
import { TrackPoint } from '../interfaces/track-point.interface';

export class SarPatternDetailDto {
  readonly id: string;
  readonly name: string;
  readonly patternType: SarPatternType;
  readonly creationDate: string;
  readonly updatedDate: string;
  readonly description: string;
  readonly parameters: SarPatternParameters;
  readonly trackPoints: readonly TrackPoint[];

  constructor(pattern: SarPattern) {
    this.id = pattern.id;
    this.name = pattern.name;
    this.patternType = pattern.patternType;
    this.creationDate = pattern.creationDate;
    this.updatedDate = pattern.updatedDate;
    this.description = pattern.description;
    this.parameters = pattern.parameters;
    this.trackPoints = pattern.trackPoints;
  }
}
