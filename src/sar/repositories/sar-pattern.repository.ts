import { SarPattern } from '../interfaces/sar-pattern.interface';

export interface SarPatternRepository {
  findAll(): Promise<readonly SarPattern[]>;
  findById(id: string): Promise<SarPattern | null>;
  create(pattern: SarPattern): Promise<SarPattern | null>;
  updateById(id: string, pattern: SarPattern): Promise<SarPattern | null>;
  deleteById(id: string): Promise<boolean>;
}
