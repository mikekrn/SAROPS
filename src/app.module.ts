import { Module } from '@nestjs/common';
import { SarModule } from './sar/sar.module';

@Module({
  imports: [SarModule],
})
export class AppModule {}
