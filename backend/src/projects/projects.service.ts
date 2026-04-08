import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ContractStatus, ContractType, ProjectStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProjectsService {
    constructor(private prisma: PrismaService) { }

    private toNumber(value: any, fallback = 0): number {
        if (value === null || value === undefined || value === '') return fallback;
        const n = Number(value);
        return Number.isFinite(n) ? n : fallback;
    }

    private mapContractStatusToProjectStatus(contractStatus: ContractStatus): ProjectStatus {
        if (contractStatus === ContractStatus.Signed) return ProjectStatus.Initialization;
        if (contractStatus === ContractStatus.Terminated) return ProjectStatus.Closed;
        return ProjectStatus.Planning;
    }

    async create(contractId: string, data: any) {
        return this.prisma.project.create({
            data: {
                contractId,
                ...data,
                budget: data.budget ? parseFloat(data.budget) : 0,
                targetProfitMargin: data.targetProfitMargin ? parseFloat(data.targetProfitMargin) : 0,
            },
            include: {
                contract: true,
                resources: true,
            }
        });
    }

    async findAll() {
        return this.prisma.project.findMany({
            include: {
                contract: {
                    include: {
                        opportunity: {
                            include: { customer: true }
                        }
                    }
                },
                resources: {
                    include: { user: true }
                },
                fundTransactions: {
                    include: {
                        collections: true,
                        allocations: true,
                        payouts: true,
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    async findOne(id: string) {
        const project = await this.prisma.project.findUnique({
            where: { id },
            include: {
                contract: {
                    include: {
                        opportunity: {
                            include: { customer: true }
                        },
                        milestones: true
                    }
                },
                resources: {
                    include: { user: true }
                },
                meetings: {
                    orderBy: { planDate: 'desc' }
                },
                risks: {
                    orderBy: { createdAt: 'desc' }
                },
                fundTransactions: {
                    include: {
                        collections: true,
                        allocations: true,
                        payouts: true,
                    },
                    orderBy: { createdAt: 'desc' }
                }
            }
        });

        if (!project) {
            return null;
        }

        const invoices = await this.prisma.invoice.findMany({
            where: {
                OR: [
                    { projectId: id },
                    { contractId: project.contractId },
                ],
            },
            orderBy: { createdAt: 'desc' },
        });

        return {
            ...project,
            invoices,
        };
    }

    async update(id: string, data: any) {
        try {
            const updateData = { ...data };
            if (updateData.budget !== undefined) updateData.budget = parseFloat(updateData.budget);
            if (updateData.targetProfitMargin !== undefined) updateData.targetProfitMargin = parseFloat(updateData.targetProfitMargin);
            if (updateData.laborCost !== undefined) updateData.laborCost = parseFloat(updateData.laborCost);
            if (updateData.outsourceCost !== undefined) updateData.outsourceCost = parseFloat(updateData.outsourceCost);
            if (updateData.travelCost !== undefined) updateData.travelCost = parseFloat(updateData.travelCost);
            if (updateData.emergencySupportCost !== undefined) updateData.emergencySupportCost = parseFloat(updateData.emergencySupportCost);
            if (updateData.thirdPartyEquipmentCost !== undefined) updateData.thirdPartyEquipmentCost = parseFloat(updateData.thirdPartyEquipmentCost);
            if (updateData.softwareCost !== undefined) updateData.softwareCost = parseFloat(updateData.softwareCost);
            if (updateData.otherWeight !== undefined) updateData.otherWeight = parseFloat(updateData.otherWeight);
            if (updateData.complexity !== undefined) updateData.complexity = updateData.complexity;

            console.log('Updating project:', id, 'with data:', updateData);

            return await this.prisma.project.update({
                where: { id },
                data: updateData
            });
        } catch (error) {
            console.error('Error updating project:', error);
            throw error;
        }
    }

    async syncByContract(contractId: string) {
        const contract = await this.prisma.contract.findUnique({
            where: { id: contractId },
            include: {
                opportunity: {
                    include: { customer: true }
                },
                project: true
            }
        });

        if (!contract) {
            throw new NotFoundException('Contract not found');
        }

        if ((contract.contractType || ContractType.SALES) !== ContractType.SALES) {
            throw new BadRequestException('Only sales contracts can generate project delivery');
        }

        if (contract.status === ContractStatus.Terminated) {
            throw new BadRequestException('Terminated contract cannot generate project delivery');
        }

        const opportunity = contract.opportunity;
        const budget =
            this.toNumber(contract.wonPrice, 0) ||
            this.toNumber(contract.totalContractValue, 0) ||
            this.toNumber(opportunity?.projectBudget, 0) ||
            this.toNumber(opportunity?.estimatedValue, 0);

        const mappedStatus = this.mapContractStatusToProjectStatus(contract.status);
        const existing = contract.project;
        const descriptionParts = [
            '项目交付',
            opportunity?.customer?.companyName,
            opportunity?.title,
            `合同:${contract.contractNumber}`,
        ].filter(Boolean);
        const mappedDescription = descriptionParts.join(' | ');

        const baseData: any = {
            budget,
            targetProfitMargin: this.toNumber(opportunity?.profitMargin, 0),
            description: mappedDescription,
            startDate: contract.startDate || existing?.startDate || new Date(),
            endDate: contract.endDate || existing?.endDate || null,
            status: mappedStatus,
            requiresInvoicing: true,
        };

        // Fill costs from opportunity but avoid overriding manually maintained non-zero values.
        const laborCost = this.toNumber(opportunity?.laborCost, 0);
        const outsourceCost = this.toNumber(opportunity?.businessCost, 0);
        const otherWeight = this.toNumber(opportunity?.otherCost, 0);

        if (!existing || this.toNumber(existing.laborCost, 0) === 0) baseData.laborCost = laborCost;
        if (!existing || this.toNumber(existing.outsourceCost, 0) === 0) baseData.outsourceCost = outsourceCost;
        if (!existing || this.toNumber(existing.otherWeight, 0) === 0) baseData.otherWeight = otherWeight;

        // If project already entered execution/closed phases, don't force rollback status.
        if (existing) {
            const keepStatus = ([
                ProjectStatus.Execution,
                ProjectStatus.Delivery,
                ProjectStatus.Maintenance,
                ProjectStatus.Closed,
            ] as ProjectStatus[]).includes(existing.status);
            if (keepStatus) {
                delete baseData.status;
            }
        }

        if (existing) {
            const project = await this.prisma.project.update({
                where: { id: existing.id },
                data: baseData,
                include: {
                    contract: true,
                    resources: true
                }
            });
            return { action: 'updated', project };
        }

        const project = await this.prisma.project.create({
            data: {
                contractId: contract.id,
                ...baseData
            },
            include: {
                contract: true,
                resources: true
            }
        });
        return { action: 'created', project };
    }

    async syncByOpportunity(opportunityId: string) {
        const opportunity = await this.prisma.opportunity.findUnique({
            where: { id: opportunityId },
            include: {
                contracts: {
                    where: {
                        contractType: ContractType.SALES,
                        status: { not: ContractStatus.Terminated }
                    },
                    orderBy: { createdAt: 'desc' }
                }
            }
        });

        if (!opportunity) {
            throw new NotFoundException('Opportunity not found');
        }

        if (!opportunity.contracts.length) {
            throw new BadRequestException('No active sales contract found for this opportunity');
        }

        const signedContract =
            opportunity.contracts.find(c => c.status === ContractStatus.Signed) ||
            opportunity.contracts[0];

        const result = await this.syncByContract(signedContract.id);
        return {
            opportunityId,
            contractId: signedContract.id,
            ...result,
        };
    }

    async syncSignedContracts() {
        const contracts = await this.prisma.contract.findMany({
            where: {
                contractType: ContractType.SALES,
                status: ContractStatus.Signed
            },
            select: { id: true, contractNumber: true }
        });

        const results: Array<{ contractId: string; contractNumber: string; action?: string; projectId?: string; error?: string; }> = [];

        for (const contract of contracts) {
            try {
                const result = await this.syncByContract(contract.id);
                results.push({
                    contractId: contract.id,
                    contractNumber: contract.contractNumber,
                    action: result.action,
                    projectId: result.project.id,
                });
            } catch (error: any) {
                results.push({
                    contractId: contract.id,
                    contractNumber: contract.contractNumber,
                    error: error?.message || 'Sync failed',
                });
            }
        }

        const successCount = results.filter(r => !r.error).length;
        return {
            total: contracts.length,
            successCount,
            failedCount: contracts.length - successCount,
            results
        };
    }

    // Resource Management
    async addResource(projectId: string, data: any) {
        return this.prisma.projectResource.create({
            data: {
                projectId,
                ...data,
                allocationPct: parseInt(data.allocationPct) || 100
            }
        });
    }

    async removeResource(id: string) {
        return this.prisma.projectResource.delete({
            where: { id }
        });
    }

    // Meeting Management
    async createMeeting(projectId: string, data: any) {
        return this.prisma.projectMeeting.create({
            data: {
                projectId,
                ...data,
                planDate: new Date(data.planDate),
                actualDate: data.actualDate ? new Date(data.actualDate) : undefined
            }
        });
    }

    async updateMeeting(id: string, data: any) {
        const updateData = { ...data };
        if (updateData.planDate) updateData.planDate = new Date(updateData.planDate);
        if (updateData.actualDate) updateData.actualDate = new Date(updateData.actualDate);

        return this.prisma.projectMeeting.update({
            where: { id },
            data: updateData
        });
    }

    // Risk Management
    async addRisk(projectId: string, data: any) {
        return this.prisma.projectRisk.create({
            data: {
                projectId,
                ...data
            }
        });
    }

    async updateRisk(id: string, data: any) {
        return this.prisma.projectRisk.update({
            where: { id },
            data
        });
    }

    async addMeetingAttachment(meetingId: string, file: Express.Multer.File) {
        // Decode Chinese filename properly
        const decodedFilename = Buffer.from(file.originalname, 'latin1').toString('utf8');

        return this.prisma.projectMeeting.update({
            where: { id: meetingId },
            data: {
                filepath: file.path,
                filename: decodedFilename,
                mimetype: file.mimetype
            }
        });
    }

    async deleteMeeting(id: string) {
        return this.prisma.projectMeeting.delete({
            where: { id }
        });
    }
}
