import { Module } from '@nestjs/common';
import { SarPatternsController } from './controllers/sar-patterns.controller';
import { InMemorySarPatternRepository } from './repositories/in-memory-sar-pattern.repository';
import { SAR_PATTERN_REPOSITORY } from './repositories/sar-pattern-repository.token';
import { SarPatternParametersValidator } from './services/sar-pattern-parameters-validator.service';
import { SarPatternValidator } from './services/sar-pattern-validator.service';
import { SarPatternsService } from './services/sar-patterns.service';

@Module({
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
  exports: [SarPatternsService],
})
export class SarModule {}
