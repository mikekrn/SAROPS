import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { CreateSarPatternDto } from '../dto/create-sar-pattern.dto';
import { ReplaceSarPatternDto } from '../dto/replace-sar-pattern.dto';
import { SarPatternDetailDto } from '../dto/sar-pattern-detail.dto';
import { SarPatternSummaryDto } from '../dto/sar-pattern-summary.dto';
import { UpdateSarPatternDto } from '../dto/update-sar-pattern.dto';
import { SarPatternsService } from '../services/sar-patterns.service';

@Controller('sar/v1')
export class SarPatternsController {
  constructor(private readonly sarPatternsService: SarPatternsService) {}

  @Get('all')
  findAll(): Promise<readonly SarPatternSummaryDto[]> {
    return this.sarPatternsService.findAll();
  }

  @Post()
  create(@Body() createDto: CreateSarPatternDto): Promise<SarPatternDetailDto> {
    return this.sarPatternsService.create(createDto);
  }

  @Get(':id')
  findById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<SarPatternDetailDto> {
    return this.sarPatternsService.findById(id);
  }

  @Patch(':id')
  updateById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() updateDto: UpdateSarPatternDto,
  ): Promise<SarPatternDetailDto> {
    return this.sarPatternsService.updateById(id, updateDto);
  }

  @Put(':id')
  replaceById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() replaceDto: ReplaceSarPatternDto,
  ): Promise<SarPatternDetailDto> {
    return this.sarPatternsService.replaceById(id, replaceDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<void> {
    return this.sarPatternsService.deleteById(id);
  }
}
