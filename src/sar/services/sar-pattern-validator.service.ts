import { BadRequestException, Injectable } from '@nestjs/common';
import { SarPattern } from '../interfaces/sar-pattern.interface';
import { TrackPoint } from '../interfaces/track-point.interface';

@Injectable()
export class SarPatternValidator {
  assertTrackPointsAreConsistent(pattern: SarPattern): void {
    for (const [index, point] of pattern.trackPoints.entries()) {
      if (point.sequence !== index) {
        throw new BadRequestException(
          'trackPoints sequences must be consecutive and start at 0',
        );
      }
    }

    const firstTrackPoint = pattern.trackPoints[0];

    if (firstTrackPoint === undefined) {
      throw new BadRequestException(
        'trackPoints must contain at least one point',
      );
    }

    const referencePoint = pattern.parameters.initialPoint;

    if (!this.pointsAreEqual(referencePoint, firstTrackPoint)) {
      throw new BadRequestException(
        'The initial point must match trackPoints[0]',
      );
    }
  }

  private pointsAreEqual(left: TrackPoint, right: TrackPoint): boolean {
    return (
      left.sequence === right.sequence &&
      left.latitude === right.latitude &&
      left.longitude === right.longitude &&
      left.altitude === right.altitude
    );
  }
}
