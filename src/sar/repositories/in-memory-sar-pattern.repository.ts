import { Injectable } from '@nestjs/common';
import { INITIAL_SAR_PATTERNS } from '../data/initial-sar-patterns';
import { SarPattern } from '../interfaces/sar-pattern.interface';
import { SarPatternRepository } from './sar-pattern.repository';

@Injectable()
export class InMemorySarPatternRepository implements SarPatternRepository {
  private readonly patterns = new Map<string, SarPattern>(
    INITIAL_SAR_PATTERNS.map((pattern) => [pattern.id, pattern]),
  );

  findAll(): Promise<readonly SarPattern[]> {
    return Promise.resolve([...this.patterns.values()]);
  }

  findById(id: string): Promise<SarPattern | null> {
    return Promise.resolve(this.patterns.get(id) ?? null);
  }

  create(pattern: SarPattern): Promise<SarPattern | null> {
    if (this.patterns.has(pattern.id)) {
      return Promise.resolve(null);
    }

    this.patterns.set(pattern.id, pattern);

    return Promise.resolve(pattern);
  }

  updateById(id: string, pattern: SarPattern): Promise<SarPattern | null> {
    if (!this.patterns.has(id)) {
      return Promise.resolve(null);
    }

    this.patterns.set(id, pattern);

    return Promise.resolve(pattern);
  }

  deleteById(id: string): Promise<boolean> {
    return Promise.resolve(this.patterns.delete(id));
  }
}
