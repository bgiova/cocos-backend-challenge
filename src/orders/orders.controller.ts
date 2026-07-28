import { Body, Controller, Param, ParseIntPipe, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersService } from './orders.service';

@ApiTags('Orders')
@Controller('users')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post(':userId/orders')
  @ApiOperation({
    summary: 'Create a new order',
    description: 'Creates a BUY, SELL, CASH_IN or CASH_OUT order.',
  })
  @ApiParam({
    name: 'userId',
    description: 'User identifier',
    type: Number,
  })
  @ApiCreatedResponse({
    description: 'Order created successfully.',
  })
  @ApiBadRequestResponse({
    description: 'Invalid request payload.',
  })
  create(
    @Param('userId', ParseIntPipe) userId: number,
    @Body() createOrderDto: CreateOrderDto,
  ) {
    return this.ordersService.create(userId, createOrderDto);
  }
}
