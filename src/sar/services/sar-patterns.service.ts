import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { CreateSarPatternDto } from '../dto/create-sar-pattern.dto';
import { SarPatternDetailDto } from '../dto/sar-pattern-detail.dto';
import { SarPatternSummaryDto } from '../dto/sar-pattern-summary.dto';
import { UpdateSarPatternDto } from '../dto/update-sar-pattern.dto';
import { SarPatternType } from '../enums/sar-pattern-type.enum';
import { SarPattern } from '../interfaces/sar-pattern.interface';
import { SarPatternRepository } from '../repositories/sar-pattern.repository';
import { SAR_PATTERN_REPOSITORY } from '../repositories/sar-pattern-repository.token';
import { SarPatternParametersValidator } from './sar-pattern-parameters-validator.service';
import { SarPatternValidator } from './sar-pattern-validator.service';

@Injectable()
export class SarPatternsService {
  constructor(
    @Inject(SAR_PATTERN_REPOSITORY)
    private readonly repository: SarPatternRepository,
    private readonly parametersValidator: SarPatternParametersValidator,
    private readonly patternValidator: SarPatternValidator,
  ) {}

  async findAll(): Promise<readonly SarPatternSummaryDto[]> {
    const patterns = await this.repository.findAll();

    return patterns.map((pattern) => new SarPatternSummaryDto(pattern));
  }

  async findById(id: string): Promise<SarPatternDetailDto> {
    const pattern = await this.repository.findById(id);

    if (pattern === null) {
      throw this.createNotFoundException(id);
    }

    return new SarPatternDetailDto(pattern);
  }

  async create(createDto: CreateSarPatternDto): Promise<SarPatternDetailDto> {
    const pattern = await this.buildCreatedPattern(createDto);

    this.patternValidator.assertTrackPointsAreConsistent(pattern);

    const storedPattern = await this.repository.create(pattern);

    if (storedPattern === null) {
      throw new ConflictException(
        `SAR pattern with id "${pattern.id}" already exists`,
      );
    }

    return new SarPatternDetailDto(storedPattern);
  }

  async updateById(
    id: string,
    updateDto: UpdateSarPatternDto,
  ): Promise<SarPatternDetailDto> {
    this.assertUpdateIsNotEmpty(updateDto);

    const existingPattern = await this.repository.findById(id);

    if (existingPattern === null) {
      throw this.createNotFoundException(id);
    }

    const updatedPattern = await this.buildUpdatedPattern(
      existingPattern,
      updateDto,
    );

    this.patternValidator.assertTrackPointsAreConsistent(updatedPattern);

    const storedPattern = await this.repository.updateById(id, updatedPattern);

    if (storedPattern === null) {
      throw this.createNotFoundException(id);
    }

    return new SarPatternDetailDto(storedPattern);
  }

  async deleteById(id: string): Promise<void> {
    const deleted = await this.repository.deleteById(id);

    if (!deleted) {
      throw this.createNotFoundException(id);
    }
  }

  private async buildCreatedPattern(
    createDto: CreateSarPatternDto,
  ): Promise<SarPattern> {
    const timestamp = new Date().toISOString();
    const commonProperties = {
      id: randomUUID(),
      name: createDto.name,
      creationDate: timestamp,
      updatedDate: timestamp,
      description: createDto.description,
      trackPoints: createDto.trackPoints,
    };

    switch (createDto.patternType) {
      case SarPatternType.EXPANDING_SQUARE: {
        const parameters =
          await this.parametersValidator.validateExpandingSquare(
            createDto.parameters,
          );

        return {
          ...commonProperties,
          patternType: SarPatternType.EXPANDING_SQUARE,
          parameters,
        };
      }
      case SarPatternType.SECTOR_SEARCH: {
        const parameters = await this.parametersValidator.validateSectorSearch(
          createDto.parameters,
        );

        return {
          ...commonProperties,
          patternType: SarPatternType.SECTOR_SEARCH,
          parameters,
        };
      }
      case SarPatternType.PARALLEL_TRACK: {
        const parameters = await this.parametersValidator.validateParallelTrack(
          createDto.parameters,
        );

        return {
          ...commonProperties,
          patternType: SarPatternType.PARALLEL_TRACK,
          parameters,
        };
      }
      case SarPatternType.CREEPING_LINE: {
        const parameters = await this.parametersValidator.validateCreepingLine(
          createDto.parameters,
        );

        return {
          ...commonProperties,
          patternType: SarPatternType.CREEPING_LINE,
          parameters,
        };
      }
    }
  }

  private async buildUpdatedPattern(
    pattern: SarPattern,
    updateDto: UpdateSarPatternDto,
  ): Promise<SarPattern> {
    const commonChanges = {
      name: updateDto.name ?? pattern.name,
      description: updateDto.description ?? pattern.description,
      updatedDate: new Date().toISOString(),
      trackPoints: updateDto.trackPoints ?? pattern.trackPoints,
    };

    switch (pattern.patternType) {
      case SarPatternType.EXPANDING_SQUARE: {
        const parameters =
          updateDto.parameters === undefined
            ? pattern.parameters
            : await this.parametersValidator.validateExpandingSquare(
                updateDto.parameters,
              );

        return { ...pattern, ...commonChanges, parameters };
      }
      case SarPatternType.SECTOR_SEARCH: {
        const parameters =
          updateDto.parameters === undefined
            ? pattern.parameters
            : await this.parametersValidator.validateSectorSearch(
                updateDto.parameters,
              );

        return { ...pattern, ...commonChanges, parameters };
      }
      case SarPatternType.PARALLEL_TRACK: {
        const parameters =
          updateDto.parameters === undefined
            ? pattern.parameters
            : await this.parametersValidator.validateParallelTrack(
                updateDto.parameters,
              );

        return { ...pattern, ...commonChanges, parameters };
      }
      case SarPatternType.CREEPING_LINE: {
        const parameters =
          updateDto.parameters === undefined
            ? pattern.parameters
            : await this.parametersValidator.validateCreepingLine(
                updateDto.parameters,
              );

        return { ...pattern, ...commonChanges, parameters };
      }
    }
  }

  private assertUpdateIsNotEmpty(updateDto: UpdateSarPatternDto): void {
    if (
      updateDto.name === undefined &&
      updateDto.description === undefined &&
      updateDto.parameters === undefined &&
      updateDto.trackPoints === undefined
    ) {
      throw new BadRequestException(
        'At least one mutable property must be provided',
      );
    }
  }

  private createNotFoundException(id: string): NotFoundException {
    return new NotFoundException(`SAR pattern with id "${id}" was not found`);
  }
}
