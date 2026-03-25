import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLeadSourceDto, UpdateLeadSourceDto } from './dto/create-lead-source.dto';

@Injectable()
export class LeadSourcesService {
  constructor(private prisma: PrismaService) {}

  async create(createLeadSourceDto: CreateLeadSourceDto) {
    return this.prisma.leadSource.create({
      data: createLeadSourceDto,
    });
  }

  async findAll() {
    return this.prisma.leadSource.findMany({
      orderBy: {
        sortOrder: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const leadSource = await this.prisma.leadSource.findUnique({
      where: { id },
    });
    if (!leadSource) {
      throw new NotFoundException(`Lead source with ID ${id} not found`);
    }
    return leadSource;
  }

  async update(id: string, updateLeadSourceDto: UpdateLeadSourceDto) {
    await this.findOne(id); // Verify exists
    return this.prisma.leadSource.update({
      where: { id },
      data: updateLeadSourceDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id); // Verify exists
    return this.prisma.leadSource.delete({
      where: { id },
    });
  }
}
