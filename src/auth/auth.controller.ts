import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { AdminLoginDto, SignInDto } from './dto';

@ApiTags('Auth')
@Controller('api/auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('signin') signIn(@Body() dto: SignInDto) { return this.auth.signIn(dto); }

  @Post('admin/login') adminLogin(@Body() dto: AdminLoginDto) { return this.auth.adminLogin(dto); }

  @Post('logout')
  @HttpCode(204)
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  logout() { return undefined; }

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  me(@Req() request: { user: { role: 'admin' | 'customer'; name?: string; phone?: string; username?: string } }) { return this.auth.me(request.user); }
}
