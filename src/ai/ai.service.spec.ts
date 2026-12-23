import { ConfigService } from '@nestjs/config';
import { AiService } from './ai.service';

describe('AiService', () => {
  it('uses the local fallback when no AI URL is configured', async () => {
    const config = new ConfigService({ AI_API_URL: '' });
    const service = new AiService(config);
    const result = await service.summarize('A short local summary');
    expect(result.provider).toBe('local-fallback');
    expect(result.summary).toBe('A short local summary');
  });
});
