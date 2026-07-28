import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import { PortfolioResponseDto } from './dto/portfolio-response.dto';
import { PortfolioService } from './portfolio.service';

@ApiTags('Portfolio')
@Controller('users')
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  @Get(':userId/portfolio')
  @ApiOperation({
    summary: 'Get user portfolio',
  })
  @ApiParam({
    name: 'userId',
    description: 'User identifier',
    type: Number,
  })
  @ApiOkResponse({
    type: PortfolioResponseDto,
  })
  async getPortfolio(
    @Param('userId', ParseIntPipe) userId: number,
  ): Promise<PortfolioResponseDto> {
    return this.portfolioService.getPortfolio(userId);
  }
}
