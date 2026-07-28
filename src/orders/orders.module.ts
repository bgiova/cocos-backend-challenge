import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { OrdersRepository } from './orders.repository';
import { PrismaModule } from '@/common/prisma/prisma.module';
import { PortfolioModule } from '@/portfolio/portfolio.module';

@Module({
  imports: [PrismaModule, PortfolioModule],
  controllers: [OrdersController],
  providers: [OrdersService, OrdersRepository],
})
export class OrdersModule {}
