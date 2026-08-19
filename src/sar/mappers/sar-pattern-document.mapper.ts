import { SarPatternType } from '../enums/sar-pattern-type.enum';
import { SarPattern } from '../interfaces/sar-pattern.interface';
import { TrackPoint } from '../interfaces/track-point.interface';
import { SarPatternParametersPersistence } from '../schemas/sar-pattern-parameters.schema';
import { SarPatternPersistence } from '../schemas/sar-pattern.schema';

export class SarPatternDocumentMapper {
  static toPersistence(pattern: SarPattern): SarPatternPersistence {
    return {
      id: pattern.id,
      name: pattern.name,
      patternType: pattern.patternType,
      creationDate: new Date(pattern.creationDate),
      updatedDate: new Date(pattern.updatedDate),
      description: pattern.description,
      parameters: this.parametersToPersistence(pattern),
      trackPoints: pattern.trackPoints.map((point) =>
        this.copyTrackPoint(point),
      ),
    };
  }

  static toDomain(document: SarPatternPersistence): SarPattern {
    const commonProperties = {
      id: document.id,
      name: document.name,
      creationDate: document.creationDate.toISOString(),
      updatedDate: document.updatedDate.toISOString(),
      description: document.description,
      trackPoints: document.trackPoints.map((point) =>
        this.copyTrackPoint(point),
      ),
    };

    switch (document.patternType) {
      case SarPatternType.EXPANDING_SQUARE:
        return {
          ...commonProperties,
          patternType: SarPatternType.EXPANDING_SQUARE,
          parameters: {
            initialPoint: this.copyTrackPoint(document.parameters.initialPoint),
            initialCourse: document.parameters.initialCourse,
            turnDirection: document.parameters.turnDirection,
            initialLegLengthNm: this.requireNumber(
              document.parameters.initialLegLengthNm,
              'initialLegLengthNm',
            ),
            legSpacingNm: this.requireNumber(
              document.parameters.legSpacingNm,
              'legSpacingNm',
            ),
            numberOfLegs: this.requireNumber(
              document.parameters.numberOfLegs,
              'numberOfLegs',
            ),
          },
        };
      case SarPatternType.SECTOR_SEARCH:
        return {
          ...commonProperties,
          patternType: SarPatternType.SECTOR_SEARCH,
          parameters: {
            initialPoint: this.copyTrackPoint(document.parameters.initialPoint),
            initialCourse: document.parameters.initialCourse,
            turnDirection: document.parameters.turnDirection,
            radiusNm: this.requireNumber(
              document.parameters.radiusNm,
              'radiusNm',
            ),
            numberOfSectors: this.requireNumber(
              document.parameters.numberOfSectors,
              'numberOfSectors',
            ),
          },
        };
      case SarPatternType.PARALLEL_TRACK:
        return {
          ...commonProperties,
          patternType: SarPatternType.PARALLEL_TRACK,
          parameters: this.parallelParametersToDomain(document.parameters),
        };
      case SarPatternType.CREEPING_LINE:
        return {
          ...commonProperties,
          patternType: SarPatternType.CREEPING_LINE,
          parameters: this.parallelParametersToDomain(document.parameters),
        };
    }
  }

  private static parametersToPersistence(
    pattern: SarPattern,
  ): SarPatternParametersPersistence {
    switch (pattern.patternType) {
      case SarPatternType.EXPANDING_SQUARE:
        return {
          initialPoint: this.copyTrackPoint(pattern.parameters.initialPoint),
          initialCourse: pattern.parameters.initialCourse,
          turnDirection: pattern.parameters.turnDirection,
          initialLegLengthNm: pattern.parameters.initialLegLengthNm,
          legSpacingNm: pattern.parameters.legSpacingNm,
          numberOfLegs: pattern.parameters.numberOfLegs,
        };
      case SarPatternType.SECTOR_SEARCH:
        return {
          initialPoint: this.copyTrackPoint(pattern.parameters.initialPoint),
          initialCourse: pattern.parameters.initialCourse,
          turnDirection: pattern.parameters.turnDirection,
          radiusNm: pattern.parameters.radiusNm,
          numberOfSectors: pattern.parameters.numberOfSectors,
        };
      case SarPatternType.PARALLEL_TRACK:
      case SarPatternType.CREEPING_LINE:
        return {
          initialPoint: this.copyTrackPoint(pattern.parameters.initialPoint),
          initialCourse: pattern.parameters.initialCourse,
          turnDirection: pattern.parameters.turnDirection,
          legLengthNm: pattern.parameters.legLengthNm,
          legSpacingNm: pattern.parameters.legSpacingNm,
          numberOfLegs: pattern.parameters.numberOfLegs,
        };
    }
  }

  private static parallelParametersToDomain(
    parameters: SarPatternParametersPersistence,
  ) {
    return {
      initialPoint: this.copyTrackPoint(parameters.initialPoint),
      initialCourse: parameters.initialCourse,
      turnDirection: parameters.turnDirection,
      legLengthNm: this.requireNumber(parameters.legLengthNm, 'legLengthNm'),
      legSpacingNm: this.requireNumber(parameters.legSpacingNm, 'legSpacingNm'),
      numberOfLegs: this.requireNumber(parameters.numberOfLegs, 'numberOfLegs'),
    };
  }

  private static copyTrackPoint(point: TrackPoint): TrackPoint {
    const requiredProperties = {
      sequence: point.sequence,
      latitude: point.latitude,
      longitude: point.longitude,
    };

    return point.altitude === undefined
      ? requiredProperties
      : { ...requiredProperties, altitude: point.altitude };
  }

  private static requireNumber(
    value: number | undefined,
    propertyName: string,
  ): number {
    if (value === undefined) {
      throw new Error(`Stored SAR pattern is missing ${propertyName}`);
    }

    return value;
  }
}
