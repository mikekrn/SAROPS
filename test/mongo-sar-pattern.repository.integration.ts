import 'reflect-metadata';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { getModelToken, MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Model } from 'mongoose';
import { createMongooseOptions } from '../src/config/database.config';
import { validateEnvironment } from '../src/config/environment.validation';
import { INITIAL_SAR_PATTERNS } from '../src/sar/data/initial-sar-patterns';
import { SarPattern } from '../src/sar/interfaces/sar-pattern.interface';
import { SarPatternRepository } from '../src/sar/repositories/sar-pattern.repository';
import { SAR_PATTERN_REPOSITORY } from '../src/sar/repositories/sar-pattern-repository.token';
import {
  SAR_PATTERN_MODEL_NAME,
  SarPatternPersistence,
} from '../src/sar/schemas/sar-pattern.schema';
import { SarModule } from '../src/sar/sar.module';
import { SarPatternSeederService } from '../src/sar/seeds/sar-pattern-seeder.service';

jest.setTimeout(15000);

describe('MongoSarPatternRepository integration', () => {
  let module: TestingModule | undefined;
  let model: Model<SarPatternPersistence> | undefined;
  let repository: SarPatternRepository;
  let seeder: SarPatternSeederService;

  beforeAll(async (): Promise<void> => {
    module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          validate: validateEnvironment,
        }),
        MongooseModule.forRootAsync({
          inject: [ConfigService],
          useFactory: (configService: ConfigService) => ({
            ...createMongooseOptions(configService),
            dbName: `${configService.getOrThrow<string>('MONGO_DATABASE')}-test`,
            retryAttempts: 0,
          }),
        }),
        SarModule,
      ],
    }).compile();

    model = module.get<Model<SarPatternPersistence>>(
      getModelToken(SAR_PATTERN_MODEL_NAME),
    );
    repository = module.get<SarPatternRepository>(SAR_PATTERN_REPOSITORY);
    seeder = module.get(SarPatternSeederService);
  });

  beforeEach(async (): Promise<void> => {
    await model?.deleteMany({}).exec();
  });

  afterAll(async (): Promise<void> => {
    await model?.deleteMany({}).exec();
    await module?.close();
  });

  it('seeds the representative patterns idempotently', async (): Promise<void> => {
    await expect(seeder.seed()).resolves.toBe(4);
    await expect(seeder.seed()).resolves.toBe(0);

    const patterns = await repository.findAll();

    expect(patterns).toEqual(INITIAL_SAR_PATTERNS);
  });

  it('persists, replaces and deletes a SAR pattern', async (): Promise<void> => {
    const pattern = INITIAL_SAR_PATTERNS[0];

    expect(pattern).toBeDefined();
    await expect(repository.create(pattern as SarPattern)).resolves.toEqual(
      pattern,
    );
    await expect(repository.create(pattern as SarPattern)).resolves.toBeNull();

    const replacement = {
      ...pattern,
      name: 'Patrón almacenado en MongoDB',
      updatedDate: '2026-08-19T18:00:00.000Z',
    } as SarPattern;

    await expect(
      repository.updateById(replacement.id, replacement),
    ).resolves.toEqual(replacement);
    await expect(repository.findById(replacement.id)).resolves.toEqual(
      replacement,
    );
    await expect(repository.deleteById(replacement.id)).resolves.toBe(true);
    await expect(repository.findById(replacement.id)).resolves.toBeNull();
  });

  it('stores BSON dates without Mongoose metadata in nested values', async (): Promise<void> => {
    const pattern = INITIAL_SAR_PATTERNS[1];

    expect(pattern).toBeDefined();
    await repository.create(pattern as SarPattern);

    const storedDocument = await model
      ?.findOne({ id: (pattern as SarPattern).id })
      .lean<SarPatternPersistence | null>()
      .exec();

    expect(storedDocument?.creationDate).toBeInstanceOf(Date);
    expect(storedDocument).not.toHaveProperty('__v');
    expect(storedDocument?.parameters.initialPoint).not.toHaveProperty('_id');
    expect(storedDocument?.trackPoints[0]).not.toHaveProperty('_id');
  });
});
