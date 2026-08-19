import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { isUUID } from 'class-validator';
import { Server } from 'node:http';
import request from 'supertest';
import { configureApp } from '../src/configure-app';
import { SarPatternsController } from '../src/sar/controllers/sar-patterns.controller';
import { InMemorySarPatternRepository } from '../src/sar/repositories/in-memory-sar-pattern.repository';
import { SAR_PATTERN_REPOSITORY } from '../src/sar/repositories/sar-pattern-repository.token';
import { SarPatternParametersValidator } from '../src/sar/services/sar-pattern-parameters-validator.service';
import { SarPatternValidator } from '../src/sar/services/sar-pattern-validator.service';
import { SarPatternsService } from '../src/sar/services/sar-patterns.service';

interface SarPatternSummaryResponse {
  readonly id: string;
  readonly name: string;
  readonly patternType: string;
  readonly updatedDate: string;
  readonly parameters?: unknown;
  readonly trackPoints?: unknown;
}

interface SectorSearchDetailResponse {
  readonly id: string;
  readonly patternType: string;
  readonly updatedDate: string;
  readonly parameters: {
    readonly initialPoint: {
      readonly sequence: number;
    };
  };
  readonly trackPoints: readonly {
    readonly sequence: number;
  }[];
}

interface SarPatternDetailResponse {
  readonly id: string;
  readonly name: string;
  readonly patternType: string;
  readonly creationDate: string;
  readonly updatedDate: string;
  readonly description: string;
}

interface ExpandingSquareDetailResponse extends SarPatternDetailResponse {
  readonly parameters: {
    readonly initialCourse: number;
    readonly initialLegLengthNm: number;
  };
}

interface CreatedSectorSearchResponse extends SarPatternDetailResponse {
  readonly parameters: {
    readonly initialPoint: {
      readonly sequence: number;
    };
    readonly radiusNm: number;
  };
  readonly trackPoints: readonly {
    readonly sequence: number;
  }[];
}

interface ErrorResponse {
  readonly message: string;
  readonly statusCode: number;
}

const validSectorSearchRequest = {
  name: 'Búsqueda por sectores Eco',
  patternType: 'SECTOR_SEARCH',
  description: 'Nuevo patrón radial para una operación SAR.',
  parameters: {
    initialPoint: {
      sequence: 0,
      latitude: 19.5,
      longitude: -119.5,
      altitude: 0,
    },
    initialCourse: 0,
    turnDirection: 'LEFT',
    radiusNm: 15,
    numberOfSectors: 3,
  },
  trackPoints: [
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
  ],
} as const;

const validExpandingSquareReplacement = {
  name: 'Cuadrado expansivo de reemplazo',
  patternType: 'EXPANDING_SQUARE',
  description: 'Representación completa que sustituye al patrón anterior.',
  parameters: {
    initialPoint: {
      sequence: 0,
      latitude: 19.5,
      longitude: -119.5,
      altitude: 0,
    },
    initialCourse: 45,
    turnDirection: 'RIGHT',
    initialLegLengthNm: 12,
    legSpacingNm: 3,
    numberOfLegs: 6,
  },
  trackPoints: [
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
  ],
} as const;

describe('SAR patterns API', () => {
  let app: INestApplication;
  let server: Server;

  beforeAll(async (): Promise<void> => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [SarPatternsController],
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

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
    server = app.getHttpServer() as Server;
  });

  afterAll(async (): Promise<void> => {
    await app.close();
  });

  it('GET /sar/v1/all returns summaries only', async (): Promise<void> => {
    const response = await request(server).get('/sar/v1/all').expect(200);
    const body =
      response.body as unknown as readonly SarPatternSummaryResponse[];

    expect(body).toHaveLength(4);
    expect(body[0]).toMatchObject({
      id: '550e8400-e29b-41d4-a716-446655440001',
      patternType: 'EXPANDING_SQUARE',
      updatedDate: '2026-07-10T18:00:00.000Z',
    });
    expect(body[0]).not.toHaveProperty('parameters');
    expect(body[0]).not.toHaveProperty('trackPoints');
  });

  it('GET /sar/v1/:id returns the complete pattern', async (): Promise<void> => {
    const response = await request(server)
      .get('/sar/v1/550e8400-e29b-41d4-a716-446655440002')
      .expect(200);
    const body = response.body as unknown as SectorSearchDetailResponse;

    expect(body.id).toBe('550e8400-e29b-41d4-a716-446655440002');
    expect(body.patternType).toBe('SECTOR_SEARCH');
    expect(body.updatedDate).toBe('2026-07-10T18:05:00.000Z');
    expect(body.parameters.initialPoint.sequence).toBe(0);
    expect(body.trackPoints[0]?.sequence).toBe(0);
  });

  it('GET /sar/v1/:id returns 400 for an invalid UUID', async (): Promise<void> => {
    await request(server).get('/sar/v1/not-a-uuid').expect(400);
  });

  it('GET /sar/v1/:id returns 404 for a missing pattern', async (): Promise<void> => {
    const response = await request(server)
      .get('/sar/v1/550e8400-e29b-41d4-a716-446655440099')
      .expect(404);
    const body = response.body as unknown as ErrorResponse;

    expect(body).toEqual(
      expect.objectContaining({
        message:
          'SAR pattern with id "550e8400-e29b-41d4-a716-446655440099" was not found',
        statusCode: 404,
      }),
    );
  });

  it('PATCH /sar/v1/:id updates and persists mutable properties', async (): Promise<void> => {
    const id = '550e8400-e29b-41d4-a716-446655440003';
    const response = await request(server)
      .patch(`/sar/v1/${id}`)
      .send({
        name: 'Trayectorias paralelas Charlie actualizadas',
        description: 'Descripción modificada mediante PATCH.',
      })
      .expect(200);
    const body = response.body as unknown as SarPatternDetailResponse;

    expect(body).toMatchObject({
      id,
      name: 'Trayectorias paralelas Charlie actualizadas',
      description: 'Descripción modificada mediante PATCH.',
      patternType: 'PARALLEL_TRACK',
      creationDate: '2026-07-10T18:10:00.000Z',
    });
    expect(Date.parse(body.updatedDate)).toBeGreaterThan(
      Date.parse(body.creationDate),
    );

    const persistedResponse = await request(server)
      .get(`/sar/v1/${id}`)
      .expect(200);
    const persistedBody =
      persistedResponse.body as unknown as SarPatternDetailResponse;

    expect(persistedBody.name).toBe(body.name);
    expect(persistedBody.updatedDate).toBe(body.updatedDate);
  });

  it('PATCH /sar/v1/:id rejects an invalid UUID', async (): Promise<void> => {
    await request(server)
      .patch('/sar/v1/not-a-uuid')
      .send({ name: 'Nombre actualizado' })
      .expect(400);
  });

  it('PATCH /sar/v1/:id replaces valid type-specific parameters', async (): Promise<void> => {
    const response = await request(server)
      .patch('/sar/v1/550e8400-e29b-41d4-a716-446655440001')
      .send({
        parameters: {
          initialPoint: {
            sequence: 0,
            latitude: 19.5,
            longitude: -119.5,
            altitude: 0,
          },
          initialCourse: 45,
          turnDirection: 'RIGHT',
          initialLegLengthNm: 12,
          legSpacingNm: 3,
          numberOfLegs: 6,
        },
      })
      .expect(200);
    const body = response.body as unknown as ExpandingSquareDetailResponse;

    expect(body.patternType).toBe('EXPANDING_SQUARE');
    expect(body.parameters.initialCourse).toBe(45);
    expect(body.parameters.initialLegLengthNm).toBe(12);
  });

  it('PATCH /sar/v1/:id returns 404 for a missing pattern', async (): Promise<void> => {
    await request(server)
      .patch('/sar/v1/550e8400-e29b-41d4-a716-446655440099')
      .send({ name: 'Nombre actualizado' })
      .expect(404);
  });

  it('PATCH /sar/v1/:id rejects an empty body', async (): Promise<void> => {
    await request(server)
      .patch('/sar/v1/550e8400-e29b-41d4-a716-446655440001')
      .send({})
      .expect(400);
  });

  it('PATCH /sar/v1/:id rejects server-managed properties', async (): Promise<void> => {
    await request(server)
      .patch('/sar/v1/550e8400-e29b-41d4-a716-446655440001')
      .send({ patternType: 'SECTOR_SEARCH' })
      .expect(400);
  });

  it('PATCH /sar/v1/:id validates parameters for the stored pattern type', async (): Promise<void> => {
    await request(server)
      .patch('/sar/v1/550e8400-e29b-41d4-a716-446655440001')
      .send({
        parameters: {
          centerPoint: {
            sequence: 0,
            latitude: 19.5,
            longitude: -119.5,
            altitude: 0,
          },
          initialCourse: 0,
          turnDirection: 'LEFT',
          radiusNm: 20,
          numberOfSectors: 3,
        },
      })
      .expect(400);
  });

  it('PATCH /sar/v1/:id validates consecutive track point sequences', async (): Promise<void> => {
    await request(server)
      .patch('/sar/v1/550e8400-e29b-41d4-a716-446655440004')
      .send({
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
      })
      .expect(400);
  });

  it('POST /sar/v1 creates and persists a complete pattern', async (): Promise<void> => {
    const response = await request(server)
      .post('/sar/v1')
      .send(validSectorSearchRequest)
      .expect(201);
    const body = response.body as unknown as CreatedSectorSearchResponse;

    expect(isUUID(body.id, '4')).toBe(true);
    expect(body).toMatchObject({
      name: validSectorSearchRequest.name,
      patternType: 'SECTOR_SEARCH',
      description: validSectorSearchRequest.description,
    });
    expect(body.creationDate).toBe(body.updatedDate);
    expect(body.parameters.initialPoint.sequence).toBe(0);
    expect(body.parameters).not.toHaveProperty('centerPoint');
    expect(body.parameters.radiusNm).toBe(15);
    expect(body.trackPoints[0]?.sequence).toBe(0);

    const persistedResponse = await request(server)
      .get(`/sar/v1/${body.id}`)
      .expect(200);

    expect(persistedResponse.body as unknown).toEqual(body);

    const allResponse = await request(server).get('/sar/v1/all').expect(200);
    const summaries =
      allResponse.body as unknown as readonly SarPatternSummaryResponse[];

    expect(summaries.some((summary) => summary.id === body.id)).toBe(true);
  });

  it('POST /sar/v1 rejects server-managed properties', async (): Promise<void> => {
    await request(server)
      .post('/sar/v1')
      .send({
        ...validSectorSearchRequest,
        id: '550e8400-e29b-41d4-a716-446655440099',
        creationDate: '2026-08-18T12:00:00.000Z',
        updatedDate: '2026-08-18T12:00:00.000Z',
      })
      .expect(400);
  });

  it('POST /sar/v1 rejects an unknown pattern type', async (): Promise<void> => {
    await request(server)
      .post('/sar/v1')
      .send({
        ...validSectorSearchRequest,
        patternType: 'UNKNOWN_PATTERN',
      })
      .expect(400);
  });

  it('POST /sar/v1 rejects parameters for another pattern type', async (): Promise<void> => {
    await request(server)
      .post('/sar/v1')
      .send({
        ...validSectorSearchRequest,
        parameters: {
          initialPoint: validSectorSearchRequest.trackPoints[0],
          initialCourse: 45,
          turnDirection: 'RIGHT',
          initialLegLengthNm: 10,
          legSpacingNm: 2.5,
          numberOfLegs: 4,
        },
      })
      .expect(400);
  });

  it('POST /sar/v1 rejects the former centerPoint property', async (): Promise<void> => {
    await request(server)
      .post('/sar/v1')
      .send({
        ...validSectorSearchRequest,
        parameters: {
          centerPoint: validSectorSearchRequest.parameters.initialPoint,
          initialCourse: 0,
          turnDirection: 'LEFT',
          radiusNm: 15,
          numberOfSectors: 3,
        },
      })
      .expect(400);
  });

  it('POST /sar/v1 rejects non-consecutive track point sequences', async (): Promise<void> => {
    await request(server)
      .post('/sar/v1')
      .send({
        ...validSectorSearchRequest,
        trackPoints: [
          validSectorSearchRequest.trackPoints[0],
          {
            ...validSectorSearchRequest.trackPoints[1],
            sequence: 2,
          },
        ],
      })
      .expect(400);
  });

  it('POST /sar/v1 rejects missing required properties', async (): Promise<void> => {
    await request(server)
      .post('/sar/v1')
      .send({ name: 'Patrón incompleto' })
      .expect(400);
  });

  it('PUT /sar/v1/:id rejects an invalid UUID', async (): Promise<void> => {
    await request(server)
      .put('/sar/v1/not-a-uuid')
      .send(validExpandingSquareReplacement)
      .expect(400);
  });

  it('PUT /sar/v1/:id returns 404 for a missing pattern', async (): Promise<void> => {
    await request(server)
      .put('/sar/v1/550e8400-e29b-41d4-a716-446655440099')
      .send(validExpandingSquareReplacement)
      .expect(404);
  });

  it('PUT /sar/v1/:id rejects an incomplete representation', async (): Promise<void> => {
    await request(server)
      .put('/sar/v1/550e8400-e29b-41d4-a716-446655440002')
      .send({
        name: 'Representación incompleta',
        patternType: 'EXPANDING_SQUARE',
      })
      .expect(400);
  });

  it('PUT /sar/v1/:id rejects server-managed properties', async (): Promise<void> => {
    await request(server)
      .put('/sar/v1/550e8400-e29b-41d4-a716-446655440002')
      .send({
        ...validExpandingSquareReplacement,
        id: '550e8400-e29b-41d4-a716-446655440003',
        creationDate: '2026-08-18T12:00:00.000Z',
        updatedDate: '2026-08-18T12:00:00.000Z',
      })
      .expect(400);
  });

  it('PUT /sar/v1/:id rejects the former centerPoint property', async (): Promise<void> => {
    await request(server)
      .put('/sar/v1/550e8400-e29b-41d4-a716-446655440002')
      .send({
        ...validSectorSearchRequest,
        parameters: {
          centerPoint: validSectorSearchRequest.parameters.initialPoint,
          initialCourse: 0,
          turnDirection: 'LEFT',
          radiusNm: 15,
          numberOfSectors: 3,
        },
      })
      .expect(400);
  });

  it('PUT /sar/v1/:id replaces the complete pattern and its type', async (): Promise<void> => {
    const id = '550e8400-e29b-41d4-a716-446655440002';
    const response = await request(server)
      .put(`/sar/v1/${id}`)
      .send(validExpandingSquareReplacement)
      .expect(200);
    const body = response.body as unknown as ExpandingSquareDetailResponse;

    expect(body).toMatchObject({
      id,
      name: validExpandingSquareReplacement.name,
      patternType: 'EXPANDING_SQUARE',
      creationDate: '2026-07-10T18:05:00.000Z',
      description: validExpandingSquareReplacement.description,
    });
    expect(Date.parse(body.updatedDate)).toBeGreaterThan(
      Date.parse(body.creationDate),
    );
    expect(body.parameters.initialLegLengthNm).toBe(12);
    expect(body.parameters).not.toHaveProperty('radiusNm');

    const persistedResponse = await request(server)
      .get(`/sar/v1/${id}`)
      .expect(200);

    expect(persistedResponse.body as unknown).toEqual(body);

    const allResponse = await request(server).get('/sar/v1/all').expect(200);
    const summaries =
      allResponse.body as unknown as readonly SarPatternSummaryResponse[];
    const summary = summaries.find((candidate) => candidate.id === id);

    expect(summary).toMatchObject({
      name: validExpandingSquareReplacement.name,
      patternType: 'EXPANDING_SQUARE',
      updatedDate: body.updatedDate,
    });
  });

  it('DELETE /sar/v1/:id removes an existing pattern', async (): Promise<void> => {
    const createResponse = await request(server)
      .post('/sar/v1')
      .send({
        ...validSectorSearchRequest,
        name: 'Patrón temporal para eliminar',
      })
      .expect(201);
    const createdPattern =
      createResponse.body as unknown as CreatedSectorSearchResponse;

    const deleteResponse = await request(server)
      .delete(`/sar/v1/${createdPattern.id}`)
      .expect(204);

    expect(deleteResponse.text).toBe('');

    await request(server).get(`/sar/v1/${createdPattern.id}`).expect(404);

    const allResponse = await request(server).get('/sar/v1/all').expect(200);
    const summaries =
      allResponse.body as unknown as readonly SarPatternSummaryResponse[];

    expect(summaries.some((summary) => summary.id === createdPattern.id)).toBe(
      false,
    );

    await request(server).delete(`/sar/v1/${createdPattern.id}`).expect(404);
  });

  it('DELETE /sar/v1/:id rejects an invalid UUID', async (): Promise<void> => {
    await request(server).delete('/sar/v1/not-a-uuid').expect(400);
  });

  it('DELETE /sar/v1/:id returns 404 for a missing pattern', async (): Promise<void> => {
    await request(server)
      .delete('/sar/v1/550e8400-e29b-41d4-a716-446655440099')
      .expect(404);
  });
});
