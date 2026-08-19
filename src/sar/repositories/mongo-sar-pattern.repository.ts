import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SarPatternDocumentMapper } from '../mappers/sar-pattern-document.mapper';
import { SarPattern } from '../interfaces/sar-pattern.interface';
import {
  SAR_PATTERN_MODEL_NAME,
  SarPatternPersistence,
} from '../schemas/sar-pattern.schema';
import { SarPatternRepository } from './sar-pattern.repository';

@Injectable()
export class MongoSarPatternRepository implements SarPatternRepository {
  constructor(
    @InjectModel(SAR_PATTERN_MODEL_NAME)
    private readonly sarPatternModel: Model<SarPatternPersistence>,
  ) {}

  async findAll(): Promise<readonly SarPattern[]> {
    const documents = await this.sarPatternModel
      .find()
      .sort({ creationDate: 1, id: 1 })
      .lean<SarPatternPersistence[]>()
      .exec();

    return documents.map((document) =>
      SarPatternDocumentMapper.toDomain(document),
    );
  }

  async findById(id: string): Promise<SarPattern | null> {
    const document = await this.sarPatternModel
      .findOne({ id })
      .lean<SarPatternPersistence | null>()
      .exec();

    return document === null
      ? null
      : SarPatternDocumentMapper.toDomain(document);
  }

  async create(pattern: SarPattern): Promise<SarPattern | null> {
    try {
      const document = await this.sarPatternModel.create(
        SarPatternDocumentMapper.toPersistence(pattern),
      );

      return SarPatternDocumentMapper.toDomain(
        document.toObject<SarPatternPersistence>(),
      );
    } catch (error: unknown) {
      if (this.isDuplicateKeyError(error)) {
        return null;
      }

      throw error;
    }
  }

  async updateById(
    id: string,
    pattern: SarPattern,
  ): Promise<SarPattern | null> {
    const document = await this.sarPatternModel
      .findOneAndReplace(
        { id },
        SarPatternDocumentMapper.toPersistence(pattern),
        { new: true, runValidators: true },
      )
      .lean<SarPatternPersistence | null>()
      .exec();

    return document === null
      ? null
      : SarPatternDocumentMapper.toDomain(document);
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await this.sarPatternModel.deleteOne({ id }).exec();

    return result.deletedCount === 1;
  }

  private isDuplicateKeyError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    );
  }
}
