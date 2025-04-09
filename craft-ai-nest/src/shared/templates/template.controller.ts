import { Controller, Get, Param, Res, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { Response } from 'express';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { LoggerService } from '../../logger/logger.service';

@ApiTags('templates')
@Controller('templates')
export class TemplateController {
  private readonly CONTEXT = 'TemplateController';

  constructor(private readonly logger: LoggerService) {
    this.logger.info('Template controller initialized', this.CONTEXT);
  }

  @Get(':path(*)')
  @ApiOperation({ summary: 'Serve a template file' })
  @ApiParam({ name: 'path', description: 'Path to the template file', type: String })
  serveTemplate(@Param('path') path: string, @Res() res: Response): void {
    this.logger.debug(`Template requested: ${path}`, this.CONTEXT);
    
    try {
      // Try multiple locations
      const possiblePaths = [
        join(process.cwd(), 'src/views', path),
        join(process.cwd(), 'src/views-old', path),
        join(process.cwd(), 'src/views', path.replace(/^pages\//, '')),
        join(process.cwd(), 'src/views-old', path.replace(/^pages\//, ''))
      ];
      
      // Find the first path that exists
      const existingPath = possiblePaths.find(p => existsSync(p));
      
      if (!existingPath) {
        this.logger.error(`Template not found: ${path} (tried: ${possiblePaths.join(', ')})`, this.CONTEXT);
        throw new NotFoundException(`Template not found: ${path}`);
      }
      
      // Determine the content type based on file extension
      const contentType = this.getContentType(path);
      
      // Read the file and serve it
      const content = readFileSync(existingPath, 'utf8');
      res.setHeader('Content-Type', contentType);
      res.send(content);
      
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      
      this.logger.error(`Error serving template: ${error.message}`, this.CONTEXT, error);
      throw new InternalServerErrorException(`Failed to serve template: ${error.message}`);
    }
  }

  private getContentType(path: string): string {
    const extension = path.split('.').pop()?.toLowerCase();
    
    switch (extension) {
      case 'html':
        return 'text/html';
      case 'css':
        return 'text/css';
      case 'js':
        return 'application/javascript';
      case 'json':
        return 'application/json';
      case 'png':
        return 'image/png';
      case 'jpg':
      case 'jpeg':
        return 'image/jpeg';
      case 'svg':
        return 'image/svg+xml';
      default:
        return 'text/plain';
    }
  }
}