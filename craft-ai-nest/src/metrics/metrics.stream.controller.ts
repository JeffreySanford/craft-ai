import { Controller, Sse } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Observable, interval } from 'rxjs';
import { map } from 'rxjs/operators';
import { LoggerService } from '../logger/logger.service';

@ApiTags('metrics')
@Controller('metrics')
export class MetricsStreamController {
  private readonly CONTEXT = 'MetricsStreamController';

  constructor(private readonly logger: LoggerService) {
    this.logger.info('Metrics stream controller initialized', this.CONTEXT);
  }

  @Sse('stream')
  @ApiOperation({ summary: 'Stream real-time metrics via Server-Sent Events' })
  metricsStream(): Observable<MessageEvent> {
    this.logger.info('Client connected to metrics stream', this.CONTEXT);
    
    // Return an Observable that emits metrics at regular intervals
    return interval(2000).pipe(
      map(() => {
        // Generate random metrics data
        const metrics = {
          cpu: Math.floor(Math.random() * 30) + 10, // 10-40%
          memory: Math.floor(Math.random() * 200) + 300, // 300-500MB
          requestRate: Math.floor(Math.random() * 50) + 50, // 50-100 req/s
          responseTime: Math.floor(Math.random() * 30) + 20, // 20-50ms
          errorRate: Math.random() * 1, // 0-1%
          uptime: process.uptime(),
          timestamp: new Date().toISOString(),
          // Include status for the dashboard
          status: Math.random() > 0.95 ? 'degraded' : 'healthy',
          components: {
            memory: {
              usedPercent: Math.floor(Math.random() * 70) + 10, // 10-80%
              available: `${Math.floor(Math.random() * 8) + 4} GB` // 4-12 GB
            },
            api: {
              requestsPerMinute: Math.floor(Math.random() * 50) + 50,
              averageResponseTime: Math.floor(Math.random() * 30) + 20
            }
          }
        };
        
        // Format as SSE MessageEvent
        return {
          data: metrics
        } as MessageEvent;
      }),
    );
  }

  @Sse('heartbeat')
  @ApiOperation({ summary: 'Heartbeat SSE endpoint for keeping connections alive' })
  heartbeat(): Observable<MessageEvent> {
    // Send a heartbeat every 30 seconds to keep connections alive
    return interval(30000).pipe(
      map(() => ({
        data: {
          type: 'heartbeat',
          timestamp: new Date().toISOString()
        }
      } as MessageEvent))
    );
  }
}