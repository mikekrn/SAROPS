import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SarPatternsController } from './controllers/sar-patterns.controller';
import { MongoSarPatternRepository } from './repositories/mongo-sar-pattern.repository';
import { SAR_PATTERN_REPOSITORY } from './repositories/sar-pattern-repository.token';
import {
  SAR_PATTERN_MODEL_NAME,
  SarPatternSchema,
} from './schemas/sar-pattern.schema';
import { SarPatternSeederService } from './seeds/sar-pattern-seeder.service';
import { SarPatternParametersValidator } from './services/sar-pattern-parameters-validator.service';
import { SarPatternValidator } from './services/sar-pattern-validator.service';
import { SarPatternsService } from './services/sar-patterns.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SAR_PATTERN_MODEL_NAME, schema: SarPatternSchema },
    ]),
  ],
  controllers: [SarPatternsController],
  providers: [
    SarPatternsService,
    SarPatternParametersValidator,
    SarPatternValidator,
    {
      provide: SAR_PATTERN_REPOSITORY,
      useClass: MongoSarPatternRepository,
    },
    SarPatternSeederService,
  ],
  exports: [SarPatternsService, SarPatternSeederService],
})
export class SarModule {}
