import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import { DishDto, DishFilterDto } from './dto';
import { DishesService } from './dishes.service';

@ApiTags('Dishes')
@Controller('api/dishes')
export class DishesController {
  constructor(private readonly dishes: DishesService) {}

  @Get() findAll(@Query() filter: DishFilterDto) { return this.dishes.findAll(filter.category, filter.search); }

  @Get(':id') findOne(@Param('id') id: string) { return this.dishes.findOne(id); }

  @Post()
  @ApiBearerAuth()
  @Roles('admin')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  create(@Body() dto: DishDto) { return this.dishes.create(dto); }

  @Post('upload')
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @Roles('admin')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } }))
  upload(@UploadedFile() file: Express.Multer.File) { return this.dishes.processUpload(file); }

  @Put(':id')
  @ApiBearerAuth()
  @Roles('admin')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  update(@Param('id') id: string, @Body() dto: DishDto) { return this.dishes.update(id, dto); }

  @Delete(':id')
  @HttpCode(204)
  @ApiBearerAuth()
  @Roles('admin')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  async remove(@Param('id') id: string) { this.dishes.remove(id); return undefined; }
}
