import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthRequest } from '../auth/auth.guard';
import { TransactionsService } from './transactions.service';
import {
  CreateTransactionDto,
  UpdateTransactionDto,
} from './transactions.dto';

@UseGuards(AuthGuard)
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  findAll(@Req() req: AuthRequest) {
    return this.transactionsService.findAll(req.user.uid);
  }

  @Get('stats/summary')
  getSummary(@Req() req: AuthRequest) {
    return this.transactionsService.getSummary(req.user.uid);
  }

  @Get('stats/charts')
  getCharts(
    @Req() req: AuthRequest,
    @Query('period') period: 'week' | 'month' | 'year' = 'month',
  ) {
    return this.transactionsService.getCharts(req.user.uid, period);
  }

  @Post()
  create(@Req() req: AuthRequest, @Body() dto: CreateTransactionDto) {
    return this.transactionsService.create(req.user.uid, dto);
  }

  @Patch(':id')
  update(
    @Req() req: AuthRequest,
    @Param('id') id: string,
    @Body() dto: UpdateTransactionDto,
  ) {
    return this.transactionsService.update(req.user.uid, id, dto);
  }

  @Delete(':id')
  remove(@Req() req: AuthRequest, @Param('id') id: string) {
    return this.transactionsService.remove(req.user.uid, id);
  }
}
