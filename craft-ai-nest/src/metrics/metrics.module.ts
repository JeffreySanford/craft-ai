import { Module } from '@nestjs/common';
import { LoggerModule } from '../logger/logger.module';
import { MetricsStreamController } from './metrics.stream.controller';

@Module({
  imports: [LoggerModule],
  controllers: [MetricsStreamController],
})
export class MetricsModule {}