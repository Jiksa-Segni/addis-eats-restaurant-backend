import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { StoreService } from '../common/store.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  it('rejects invalid admin credentials', async () => {
    const jwt = { sign: jest.fn(() => 'token') } as unknown as JwtService;
    const config = new ConfigService({ ADMIN_USERNAME: 'admin', ADMIN_PASSWORD: 'addis2024' });
    const store = new StoreService();
    const service = new AuthService(jwt, config, store);
    await service.onModuleInit();

    await expect(service.adminLogin({ username: 'admin', password: 'wrong-password' })).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('creates a customer identity and signs a JWT', async () => {
    const jwt = { sign: jest.fn(() => 'customer-token') } as unknown as JwtService;
    const config = new ConfigService({});
    const store = new StoreService();
    store.db.customers = [];
    store.save = jest.fn();
    const service = new AuthService(jwt, config, store);

    const result = await service.signIn({ name: 'Test Customer', phone: '0912345678' });
    expect(result.token).toBe('customer-token');
    expect(result.user.phone).toBe('0912345678');
  });
});
