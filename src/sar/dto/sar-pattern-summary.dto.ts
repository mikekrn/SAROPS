import { SarPatternType } from '../enums/sar-pattern-type.enum';
import { SarPattern } from '../interfaces/sar-pattern.interface';

export class SarPatternSummaryDto {
  readonly id: string;
  readonly name: string;
  readonly patternType: SarPatternType;
  readonly creationDate: string;
  readonly updatedDate: string;
  readonly description: string;

  constructor(pattern: SarPattern) {
    this.id = pattern.id;
    this.name = pattern.name;
    this.patternType = pattern.patternType;
    this.creationDate = pattern.creationDate;
    this.updatedDate = pattern.updatedDate;
    this.description = pattern.description;
  }
}
