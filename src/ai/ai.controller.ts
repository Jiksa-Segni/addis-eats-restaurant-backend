import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';
import { AiService } from './ai.service';

class SummarizeDto {
  @IsString()
  @MinLength(20)
  text!: string;
}

@ApiTags('AI')
@Controller('api/ai')
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Post('summarize') summarize(@Body() dto: SummarizeDto) { return this.ai.summarize(dto.text); }
}
