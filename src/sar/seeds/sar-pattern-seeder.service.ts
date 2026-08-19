import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { INITIAL_SAR_PATTERNS } from '../data/initial-sar-patterns';
import { SarPatternDocumentMapper } from '../mappers/sar-pattern-document.mapper';
import {
  SAR_PATTERN_MODEL_NAME,
  SarPatternPersistence,
} from '../schemas/sar-pattern.schema';

@Injectable()
export class SarPatternSeederService {
  constructor(
    @InjectModel(SAR_PATTERN_MODEL_NAME)
    private readonly sarPatternModel: Model<SarPatternPersistence>,
  ) {}

  async seed(): Promise<number> {
    const result = await this.sarPatternModel.bulkWrite(
      INITIAL_SAR_PATTERNS.map((pattern) => ({
        updateOne: {
          filter: { id: pattern.id },
          update: {
            $setOnInsert: SarPatternDocumentMapper.toPersistence(pattern),
          },
          upsert: true,
        },
      })),
      { ordered: false },
    );

    return result.upsertedCount;
  }
}
