import { BadRequestException, Injectable, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { StoreService } from '../common/store.service';
import { AdminLoginDto, SignInDto } from './dto';

@Injectable()
export class AuthService implements OnModuleInit {
  private adminPasswordHash = '';

  constructor(private readonly jwt: JwtService, private readonly config: ConfigService, private readonly store: StoreService) {}

  async onModuleInit() {
    const password = this.config.get<string>('ADMIN_PASSWORD') || 'addis2024';
    this.adminPasswordHash = await bcrypt.hash(password, 12);
  }

  async signIn(dto: SignInDto) {
    const phone = dto.phone.replace(/\D/g, '');
    let customer = this.store.db.customers.find((entry) => entry.phone === phone);
    const passwordHash = dto.password ? await bcrypt.hash(dto.password, 12) : undefined;
    if (customer) {
      customer.name = dto.name.trim();
    } else {
      customer = { name: dto.name.trim(), phone, createdAt: new Date().toISOString(), ...(passwordHash ? { passwordHash } : {}) } as { name: string; phone: string; createdAt: string; passwordHash?: string };
      (this.store.db.customers as Array<{ name: string; phone: string; createdAt: string; passwordHash?: string }>).push(customer);
    }
    if (passwordHash) (customer as { passwordHash?: string }).passwordHash = passwordHash;
    this.store.save();

    const payload = { sub: phone, role: 'customer', name: customer.name, phone };
    return { token: this.jwt.sign(payload), user: { name: customer.name, phone } };
  }

  async adminLogin(dto: AdminLoginDto) {
    const configuredName = (this.config.get<string>('ADMIN_USERNAME') || 'admin').trim().toLowerCase();
    const validName = dto.username.trim().toLowerCase() === configuredName;
    const validPassword = await bcrypt.compare(dto.password, this.adminPasswordHash);
    if (!validName || !validPassword) throw new UnauthorizedException('Wrong username or password.');
    const username = configuredName;
    const payload = { sub: 'admin', role: 'admin', username };
    return { token: this.jwt.sign(payload), admin: { username } };
  }

  me(user: { role: 'admin' | 'customer'; name?: string; phone?: string; username?: string }) {
    if (user.role === 'admin') return { type: 'admin', admin: { username: user.username } };
    return { type: 'customer', user: { name: user.name, phone: user.phone } };
  }
}
