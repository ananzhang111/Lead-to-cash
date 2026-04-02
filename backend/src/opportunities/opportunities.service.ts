import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOpportunityDto } from './dto/create-opportunity.dto';
import { CreateFollowUpDto } from './dto/create-follow-up.dto';
import { UpdateOpportunityDto } from './dto/update-opportunity.dto';

@Injectable()
export class OpportunitiesService {
    constructor(private prisma: PrismaService) { }

    async create(createOpportunityDto: CreateOpportunityDto) {
        // Generate opportunity number: OPP-YYYY-NNNN
        const year = new Date().getFullYear();
        const prefix = `OPP-${year}-`;

        // Find the highest existing number for this year
        const lastOpp = await this.prisma.opportunity.findFirst({
            where: {
                opportunityNumber: { startsWith: prefix }
            },
            orderBy: { opportunityNumber: 'desc' }
        });

        let nextNum = 1;
        if (lastOpp && lastOpp.opportunityNumber) {
            const lastNum = parseInt(lastOpp.opportunityNumber.split('-')[2], 10);
            nextNum = lastNum + 1;
        }

        const opportunityNumber = `${prefix}${nextNum.toString().padStart(4, '0')}`;

        const { vendorIds, sourceId, ...rest } = createOpportunityDto;

        // Handle sourceId - if it's not a valid UUID, find or create the lead source
        let finalSourceId = sourceId;
        if (sourceId) {
            const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(sourceId);
            if (!isValidUuid) {
                // It's an enum value, find or create the lead source
                const leadSource = await this.prisma.leadSource.upsert({
                    where: { id: sourceId },
                    update: { name: sourceId },
                    create: { id: sourceId, name: sourceId },
                }).catch(() => {
                    return this.prisma.leadSource.create({
                        data: { id: sourceId, name: sourceId },
                    });
                });
                finalSourceId = leadSource.id;
            }
        }

        return this.prisma.opportunity.create({
            data: {
                ...rest,
                opportunityNumber,
                sourceId: finalSourceId,
                expectedCloseDate: rest.expectedCloseDate ? new Date(rest.expectedCloseDate) : undefined,
                vendors: vendorIds && vendorIds.length > 0 ? {
                    connect: vendorIds.map(id => ({ id }))
                } : undefined,
            },
            include: {
                customer: true,
                endCustomer: true,
                vendors: true,
                source: true,
            },
        });
    }

    async update(id: string, updateOpportunityDto: any) {
        // Prepare data with proper date conversion
        const { vendorIds, sourceId, status, ...rest } = updateOpportunityDto;
        const data: any = { ...rest };

        // Keep status if provided
        if (status) {
            data.status = status;
        }

        // Convert expectedCloseDate string to Date if provided
        if (data.expectedCloseDate && typeof data.expectedCloseDate === 'string') {
            data.expectedCloseDate = new Date(data.expectedCloseDate);
        }

        // Remove null values to avoid Prisma errors
        const nullableFields = new Set(['sourceId', 'endCustomerId']);
        Object.keys(data).forEach(key => {
            if (data[key] === null && !nullableFields.has(key)) {
                delete data[key];
            }
        });

        // Handle sourceId - if it's not a valid UUID, find or create the lead source
        if (sourceId === null) {
            data.sourceId = null;
        } else if (sourceId) {
            const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(sourceId);
            if (!isValidUuid) {
                // It's an enum value, find or create the lead source
                const leadSource = await this.prisma.leadSource.upsert({
                    where: { id: sourceId },
                    update: { name: sourceId },
                    create: { id: sourceId, name: sourceId },
                }).catch(() => {
                    // If upsert fails (ID doesn't exist), create a new one
                    return this.prisma.leadSource.create({
                        data: { id: sourceId, name: sourceId },
                    });
                });
                data.sourceId = leadSource.id;
            } else {
                data.sourceId = sourceId;
            }
        }

        if (Object.prototype.hasOwnProperty.call(updateOpportunityDto, 'endCustomerId')) {
            data.endCustomerId = updateOpportunityDto.endCustomerId || null;
        }

        // Handle vendor relationship update
        const updateData: any = { ...data };
        if (vendorIds && Array.isArray(vendorIds)) {
            updateData.vendors = {
                set: vendorIds.map((vid: string) => ({ id: vid }))
            };
        }

        return this.prisma.opportunity.update({
            where: { id },
            data: updateData,
            include: {
                customer: true,
                endCustomer: true,
                vendors: true,
                source: true,
            },
        });
    }

    async findAll() {
        return this.prisma.opportunity.findMany({
            include: {
                customer: true,
                endCustomer: true,
                procurements: true,
                source: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: string) {
        return this.prisma.opportunity.findUnique({
            where: { id },
            include: {
                customer: true,
                endCustomer: true,
                vendors: true,
                contracts: true,
                followUps: {
                    orderBy: { createdAt: 'desc' },
                    include: { user: true }
                },
                attachments: {
                    orderBy: { createdAt: 'desc' },
                },
                source: true,
            },
        });
    }

    // FollowUp methods
    async createFollowUp(opportunityId: string, dto: CreateFollowUpDto, user?: any) {
        try {
            console.log('Creating follow-up:', { opportunityId, dto, user });
            const result = await this.prisma.followUp.create({
                data: {
                    opportunityId,
                    content: dto.content,
                    createdById: user?.userId || null,
                },
            });
            console.log('Follow-up created successfully:', result.id);
            return result;
        } catch (error) {
            console.error('Error creating follow-up:', error);
            throw error;
        }
    }

    async getFollowUps(opportunityId: string) {
        return this.prisma.followUp.findMany({
            where: { opportunityId },
            include: { user: true }, // Include user details
            orderBy: { createdAt: 'desc' },
        });
    }

    // Attachment methods
    async createAttachment(opportunityId: string, fileData: any, user?: any) {
        // fileData contains filename, filepath, mimetype, size
        return this.prisma.attachment.create({ // NOTE: Attachment model didn't have uploadedBy in previous schema read, need to check if I updated it? 
            // Wait, I only updated ProcurementDocument in schema. Is Attachment on Opportunity needing this too?
            // User request: "上传技术方案和商务方案" (Procurement related) primarily. 
            // So focus on ProcurementsService later.
            data: {
                ...fileData,
                opportunityId,
                // uploadedById: user?.userId 
            },
        });
    }

    async getAttachments(opportunityId: string) {
        return this.prisma.attachment.findMany({
            where: { opportunityId },
            orderBy: { createdAt: 'desc' },
        });
    }

    async remove(id: string) {
        const existing = await this.prisma.opportunity.findUnique({
            where: { id },
            select: { id: true }
        });

        if (!existing) {
            throw new NotFoundException('Opportunity not found');
        }

        return this.prisma.$transaction(async (tx) => {
            // Keep generated contracts, only unlink them from the opportunity.
            await tx.contract.updateMany({
                where: { opportunityId: id },
                data: { opportunityId: null }
            });

            // Procurements and their children (tasks/documents/lineItems) are removed.
            await tx.procurement.deleteMany({
                where: { opportunityId: id }
            });

            await tx.followUp.deleteMany({
                where: { opportunityId: id }
            });

            await tx.attachment.deleteMany({
                where: { opportunityId: id }
            });

            return tx.opportunity.delete({
                where: { id }
            });
        });
    }
}
