import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { isUUID } from 'class-validator';
import { CreateSarPatternDto } from '../dto/create-sar-pattern.dto';
import { SarPatternType } from '../enums/sar-pattern-type.enum';
import { InMemorySarPatternRepository } from '../repositories/in-memory-sar-pattern.repository';
import { SarPatternRepository } from '../repositories/sar-pattern.repository';
import { SAR_PATTERN_REPOSITORY } from '../repositories/sar-pattern-repository.token';
import { SarPatternParametersValidator } from './sar-pattern-parameters-validator.service';
import { SarPatternValidator } from './sar-pattern-validator.service';
import { SarPatternsService } from './sar-patterns.service';

const sharedTrackPoints = [
  {
    sequence: 0,
    latitude: 19.5,
    longitude: -119.5,
    altitude: 0,
  },
  {
    sequence: 1,
    latitude: 19.6,
    longitude: -119.5,
    altitude: 0,
  },
] as const;

const createCases = [
  {
    name: 'Cuadrado expansivo nuevo',
    patternType: SarPatternType.EXPANDING_SQUARE,
    description: 'Nuevo patrón cuadrado expansivo.',
    parameters: {
      initialPoint: sharedTrackPoints[0],
      initialCourse: 45,
      turnDirection: 'RIGHT',
      initialLegLengthNm: 10,
      legSpacingNm: 2.5,
      numberOfLegs: 4,
    },
    trackPoints: sharedTrackPoints,
  },
  {
    name: 'Búsqueda por sectores nueva',
    patternType: SarPatternType.SECTOR_SEARCH,
    description: 'Nuevo patrón de búsqueda por sectores.',
    parameters: {
      initialPoint: sharedTrackPoints[0],
      initialCourse: 0,
      turnDirection: 'LEFT',
      radiusNm: 20,
      numberOfSectors: 3,
    },
    trackPoints: sharedTrackPoints,
  },
  {
    name: 'Trayectorias paralelas nuevas',
    patternType: SarPatternType.PARALLEL_TRACK,
    description: 'Nuevo patrón de trayectorias paralelas.',
    parameters: {
      initialPoint: sharedTrackPoints[0],
      initialCourse: 90,
      turnDirection: 'RIGHT',
      legLengthNm: 10.8,
      legSpacingNm: 3.2,
      numberOfLegs: 8,
    },
    trackPoints: sharedTrackPoints,
  },
  {
    name: 'Línea progresiva nueva',
    patternType: SarPatternType.CREEPING_LINE,
    description: 'Nuevo patrón de línea progresiva.',
    parameters: {
      initialPoint: sharedTrackPoints[0],
      initialCourse: 90,
      turnDirection: 'RIGHT',
      legLengthNm: 10.8,
      legSpacingNm: 3.2,
      numberOfLegs: 8,
    },
    trackPoints: sharedTrackPoints,
  },
] as const satisfies readonly CreateSarPatternDto[];

describe('SarPatternsService', () => {
  let service: SarPatternsService;
  let repository: SarPatternRepository;

  beforeEach(async (): Promise<void> => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SarPatternsService,
        SarPatternParametersValidator,
        SarPatternValidator,
        {
          provide: SAR_PATTERN_REPOSITORY,
          useClass: InMemorySarPatternRepository,
        },
      ],
    }).compile();

    service = module.get(SarPatternsService);
    repository = module.get(SAR_PATTERN_REPOSITORY);
  });

  it('returns summaries for all SAR patterns', async (): Promise<void> => {
    const patterns = await service.findAll();

    expect(patterns).toHaveLength(4);
    expect(patterns[0]).toEqual({
      id: '550e8400-e29b-41d4-a716-446655440001',
      name: 'Búsqueda cuadrada expansiva Alfa',
      patternType: SarPatternType.EXPANDING_SQUARE,
      creationDate: '2026-07-10T18:00:00.000Z',
      updatedDate: '2026-07-10T18:00:00.000Z',
      description:
        'Patrón de búsqueda que inicia en el datum y expande progresivamente la longitud de sus tramos.',
    });
    expect(patterns[0]).not.toHaveProperty('parameters');
    expect(patterns[0]).not.toHaveProperty('trackPoints');
  });

  it('returns the complete SAR pattern for an existing id', async (): Promise<void> => {
    const pattern = await service.findById(
      '550e8400-e29b-41d4-a716-446655440001',
    );

    expect(pattern.patternType).toBe(SarPatternType.EXPANDING_SQUARE);
    expect(pattern.updatedDate).toBe('2026-07-10T18:00:00.000Z');
    expect(pattern.parameters).toHaveProperty('initialPoint.sequence', 0);
    expect(pattern.trackPoints[0]).toEqual(
      expect.objectContaining({ sequence: 0 }),
    );
  });

  it('throws NotFoundException for a missing pattern', async (): Promise<void> => {
    await expect(
      service.findById('550e8400-e29b-41d4-a716-446655440099'),
    ).rejects.toThrow(NotFoundException);
  });

  it.each(createCases)(
    'creates and persists a $patternType pattern',
    async (createDto): Promise<void> => {
      const created = await service.create(createDto);

      expect(isUUID(created.id, '4')).toBe(true);
      expect(created.patternType).toBe(createDto.patternType);
      expect(created.creationDate).toBe(created.updatedDate);
      expect(Number.isNaN(Date.parse(created.creationDate))).toBe(false);
      await expect(service.findById(created.id)).resolves.toEqual(created);
      await expect(service.findAll()).resolves.toHaveLength(5);
    },
  );

  it('rejects parameters that do not match the new pattern type', async (): Promise<void> => {
    await expect(
      service.create({
        ...createCases[0],
        parameters: {
          centerPoint: sharedTrackPoints[0],
          radiusNm: 20,
          numberOfSectors: 3,
        },
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects a new pattern whose reference point differs from trackPoints[0]', async (): Promise<void> => {
    await expect(
      service.create({
        ...createCases[0],
        parameters: {
          ...createCases[0].parameters,
          initialPoint: {
            sequence: 0,
            latitude: 20,
            longitude: -119.5,
            altitude: 0,
          },
        },
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('translates a repository id collision into ConflictException', async (): Promise<void> => {
    jest.spyOn(repository, 'create').mockResolvedValueOnce(null);

    await expect(service.create(createCases[0])).rejects.toThrow(
      ConflictException,
    );
  });

  it('updates mutable properties and persists the result', async (): Promise<void> => {
    const id = '550e8400-e29b-41d4-a716-446655440003';
    const original = await service.findById(id);

    const updated = await service.updateById(id, {
      name: 'Trayectorias paralelas Charlie actualizadas',
      description: 'Descripción modificada mediante PATCH.',
    });

    expect(updated.name).toBe('Trayectorias paralelas Charlie actualizadas');
    expect(updated.description).toBe('Descripción modificada mediante PATCH.');
    expect(updated.id).toBe(original.id);
    expect(updated.patternType).toBe(original.patternType);
    expect(updated.creationDate).toBe(original.creationDate);
    expect(Date.parse(updated.updatedDate)).toBeGreaterThan(
      Date.parse(original.updatedDate),
    );
    await expect(service.findById(id)).resolves.toEqual(updated);
  });

  it('rejects an empty update', async (): Promise<void> => {
    await expect(
      service.updateById('550e8400-e29b-41d4-a716-446655440001', {}),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects parameters that do not match the stored pattern type', async (): Promise<void> => {
    await expect(
      service.updateById('550e8400-e29b-41d4-a716-446655440001', {
        parameters: {
          radiusNm: 20,
          numberOfSectors: 3,
        },
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects non-consecutive track point sequences', async (): Promise<void> => {
    await expect(
      service.updateById('550e8400-e29b-41d4-a716-446655440004', {
        trackPoints: [
          {
            sequence: 0,
            latitude: 19.5,
            longitude: -119.5,
            altitude: 0,
          },
          {
            sequence: 2,
            latitude: 19.3,
            longitude: -96.2,
            altitude: 0,
          },
        ],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('replaces a complete pattern and allows changing its type', async (): Promise<void> => {
    const id = '550e8400-e29b-41d4-a716-446655440002';
    const original = await service.findById(id);
    const replacement = await service.replaceById(id, {
      ...createCases[0],
      name: 'Cuadrado expansivo de reemplazo',
    });

    expect(replacement.id).toBe(original.id);
    expect(replacement.creationDate).toBe(original.creationDate);
    expect(Date.parse(replacement.updatedDate)).toBeGreaterThan(
      Date.parse(original.updatedDate),
    );
    expect(replacement.patternType).toBe(SarPatternType.EXPANDING_SQUARE);
    expect(replacement.parameters).toHaveProperty('initialLegLengthNm', 10);
    expect(replacement.parameters).not.toHaveProperty('radiusNm');
    await expect(service.findById(id)).resolves.toEqual(replacement);
  });

  it('rejects an invalid replacement without modifying the existing pattern', async (): Promise<void> => {
    const id = '550e8400-e29b-41d4-a716-446655440002';
    const original = await service.findById(id);

    await expect(
      service.replaceById(id, {
        ...createCases[1],
        parameters: createCases[0].parameters,
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(service.findById(id)).resolves.toEqual(original);
  });

  it('rejects a replacement whose initial point differs from trackPoints[0]', async (): Promise<void> => {
    await expect(
      service.replaceById('550e8400-e29b-41d4-a716-446655440002', {
        ...createCases[1],
        parameters: {
          ...createCases[1].parameters,
          initialPoint: {
            sequence: 0,
            latitude: 20,
            longitude: -119.5,
            altitude: 0,
          },
        },
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException when replacing a missing pattern', async (): Promise<void> => {
    await expect(
      service.replaceById(
        '550e8400-e29b-41d4-a716-446655440099',
        createCases[0],
      ),
    ).rejects.toThrow(NotFoundException);
  });

  it('deletes an existing pattern and persists its removal', async (): Promise<void> => {
    const id = '550e8400-e29b-41d4-a716-446655440004';

    await expect(service.deleteById(id)).resolves.toBeUndefined();
    await expect(service.findById(id)).rejects.toThrow(NotFoundException);

    const remainingPatterns = await service.findAll();

    expect(remainingPatterns).toHaveLength(3);
    expect(remainingPatterns.some((pattern) => pattern.id === id)).toBe(false);
  });

  it('throws NotFoundException when deleting a missing pattern', async (): Promise<void> => {
    await expect(
      service.deleteById('550e8400-e29b-41d4-a716-446655440099'),
    ).rejects.toThrow(NotFoundException);
  });
});
