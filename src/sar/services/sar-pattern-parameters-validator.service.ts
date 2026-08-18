import { BadRequestException, Injectable } from '@nestjs/common';
import { ClassConstructor, plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreepingLineParametersDto } from '../dto/parameters/creeping-line-parameters.dto';
import { ExpandingSquareParametersDto } from '../dto/parameters/expanding-square-parameters.dto';
import { ParallelTrackParametersDto } from '../dto/parameters/parallel-track-parameters.dto';
import { SectorSearchParametersDto } from '../dto/parameters/sector-search-parameters.dto';

@Injectable()
export class SarPatternParametersValidator {
  validateExpandingSquare(
    value: Record<string, unknown>,
  ): Promise<ExpandingSquareParametersDto> {
    return this.validateDto(ExpandingSquareParametersDto, value);
  }

  validateSectorSearch(
    value: Record<string, unknown>,
  ): Promise<SectorSearchParametersDto> {
    return this.validateDto(SectorSearchParametersDto, value);
  }

  validateParallelTrack(
    value: Record<string, unknown>,
  ): Promise<ParallelTrackParametersDto> {
    return this.validateDto(ParallelTrackParametersDto, value);
  }

  validateCreepingLine(
    value: Record<string, unknown>,
  ): Promise<CreepingLineParametersDto> {
    return this.validateDto(CreepingLineParametersDto, value);
  }

  private async validateDto<T extends object>(
    dtoClass: ClassConstructor<T>,
    value: Record<string, unknown>,
  ): Promise<T> {
    const instance = plainToInstance(dtoClass, value);
    const errors = await validate(instance, {
      forbidNonWhitelisted: true,
      forbidUnknownValues: true,
      whitelist: true,
    });

    if (errors.length > 0) {
      throw new BadRequestException(
        'parameters contain invalid, missing or unexpected values',
      );
    }

    return instance;
  }
}
