import { SarPatternType } from '../enums/sar-pattern-type.enum';
import { TurnDirection } from '../enums/turn-direction.enum';
import { SarPattern } from '../interfaces/sar-pattern.interface';

export const INITIAL_SAR_PATTERNS: readonly SarPattern[] = [
  {
    id: '550e8400-e29b-41d4-a716-446655440001',
    name: 'Búsqueda cuadrada expansiva Alfa',
    patternType: SarPatternType.EXPANDING_SQUARE,
    creationDate: '2026-07-10T18:00:00.000Z',
    updatedDate: '2026-07-10T18:00:00.000Z',
    description:
      'Patrón de búsqueda que inicia en el datum y expande progresivamente la longitud de sus tramos.',
    parameters: {
      initialPoint: {
        sequence: 0,
        latitude: 19.5,
        longitude: -119.5,
        altitude: 0.0,
      },
      initialCourse: 0,
      turnDirection: TurnDirection.RIGHT,
      initialLegLengthNm: 10.0,
      legSpacingNm: 2.5,
      numberOfLegs: 4,
    },
    trackPoints: [
      {
        sequence: 0,
        latitude: 19.5,
        longitude: -119.5,
        altitude: 0.0,
      },
      {
        sequence: 1,
        latitude: 19.2001,
        longitude: -96.1001,
        altitude: 0.0,
      },
      {
        sequence: 2,
        latitude: 19.2046,
        longitude: -96.1001,
        altitude: 0.0,
      },
      {
        sequence: 3,
        latitude: 19.2046,
        longitude: -96.0953,
        altitude: 0.0,
      },
      {
        sequence: 4,
        latitude: 19.1956,
        longitude: -96.0953,
        altitude: 0.0,
      },
      {
        sequence: 5,
        latitude: 19.1956,
        longitude: -96.1049,
        altitude: 0.0,
      },
    ],
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440002',
    name: 'Búsqueda por sectores Bravo',
    patternType: SarPatternType.SECTOR_SEARCH,
    creationDate: '2026-07-10T18:05:00.000Z',
    updatedDate: '2026-07-10T18:05:00.000Z',
    description:
      'Patrón radial empleado cuando la posición probable del objetivo es conocida con precisión.',
    parameters: {
      initialPoint: {
        sequence: 0,
        latitude: 19.5,
        longitude: -119.5,
        altitude: 0.0,
      },
      initialCourse: 0,
      turnDirection: TurnDirection.LEFT,
      radiusNm: 20.0,
      numberOfSectors: 3,
    },
    trackPoints: [
      {
        sequence: 0,
        latitude: 19.5,
        longitude: -119.5,
        altitude: 0.0,
      },
      {
        sequence: 1,
        latitude: 19.25,
        longitude: -96.15,
        altitude: 0.0,
      },
      {
        sequence: 2,
        latitude: 19.268,
        longitude: -96.15,
        altitude: 0.0,
      },
      {
        sequence: 3,
        latitude: 19.25,
        longitude: -96.15,
        altitude: 0.0,
      },
      {
        sequence: 4,
        latitude: 19.241,
        longitude: -96.1335,
        altitude: 0.0,
      },
      {
        sequence: 5,
        latitude: 19.25,
        longitude: -96.15,
        altitude: 0.0,
      },
    ],
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440003',
    name: 'Trayectorias paralelas Charlie',
    patternType: SarPatternType.PARALLEL_TRACK,
    creationDate: '2026-07-10T18:10:00.000Z',
    updatedDate: '2026-07-10T18:10:00.000Z',
    description:
      'Patrón formado por trayectorias paralelas para cubrir sistemáticamente un área rectangular.',
    parameters: {
      initialPoint: {
        sequence: 0,
        latitude: 19.5,
        longitude: -119.5,
        altitude: 0.0,
      },
      initialCourse: 90.0,
      turnDirection: TurnDirection.RIGHT,
      legLengthNm: 10.8,
      legSpacingNm: 3.2,
      numberOfLegs: 8,
    },
    trackPoints: [
      {
        sequence: 0,
        latitude: 19.5,
        longitude: -119.5,
        altitude: 0.0,
      },
      {
        sequence: 1,
        latitude: 19.3,
        longitude: -96.2,
        altitude: 0.0,
      },
      {
        sequence: 2,
        latitude: 19.3,
        longitude: -96.105,
        altitude: 0.0,
      },
      {
        sequence: 3,
        latitude: 19.2955,
        longitude: -96.105,
        altitude: 0.0,
      },
      {
        sequence: 4,
        latitude: 19.2955,
        longitude: -96.2,
        altitude: 0.0,
      },
    ],
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440004',
    name: 'Línea progresiva Delta',
    patternType: SarPatternType.CREEPING_LINE,
    creationDate: '2026-07-10T18:15:00.000Z',
    updatedDate: '2026-07-10T18:15:00.000Z',
    description:
      'Patrón de búsqueda con recorridos paralelos cortos que avanzan progresivamente a lo largo del eje principal.',
    parameters: {
      initialPoint: {
        sequence: 0,
        latitude: 19.5,
        longitude: -119.5,
        altitude: 0.0,
      },
      initialCourse: 90.0,
      turnDirection: TurnDirection.RIGHT,
      legLengthNm: 10.8,
      legSpacingNm: 3.2,
      numberOfLegs: 8,
    },
    trackPoints: [
      {
        sequence: 0,
        latitude: 19.5,
        longitude: -119.5,
        altitude: 0.0,
      },
      {
        sequence: 1,
        latitude: 19.3,
        longitude: -96.2,
        altitude: 0.0,
      },
      {
        sequence: 2,
        latitude: 19.3,
        longitude: -96.105,
        altitude: 0.0,
      },
      {
        sequence: 3,
        latitude: 19.2955,
        longitude: -96.105,
        altitude: 0.0,
      },
      {
        sequence: 4,
        latitude: 19.2955,
        longitude: -96.2,
        altitude: 0.0,
      },
    ],
  },
];
