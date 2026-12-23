import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(private readonly config: ConfigService) {}

  async summarize(text: string) {
    const url = this.config.get<string>('AI_API_URL');
    if (!url) {
      const words = text.trim().split(/\s+/).filter(Boolean);
      return { summary: words.length <= 40 ? text.trim() : `${words.slice(0, 40).join(' ')}…`, provider: 'local-fallback' };
    }

    const timeout = Number(this.config.get<string>('AI_TIMEOUT_MS') || 8000);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(this.config.get<string>('AI_API_KEY') ? { Authorization: `Bearer ${this.config.get<string>('AI_API_KEY')}` } : {}) }, body: JSON.stringify({ text }), signal: controller.signal });
      if (!response.ok) throw new Error(`AI provider returned ${response.status}`);
      const data = await response.json() as { summary?: string };
      if (!data.summary) throw new Error('AI provider returned no summary');
      return { summary: data.summary, provider: 'external' };
    } catch (error) {
      this.logger.error(`AI request failed: ${(error as Error).message}`);
      throw new ServiceUnavailableException('AI service is temporarily unavailable.');
    } finally {
      clearTimeout(timer);
    }
  }
}
