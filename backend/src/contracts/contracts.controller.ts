import { BadRequestException, Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ContractsService } from './contracts.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';
import { CreateProcurementContractDto } from './dto/create-procurement-contract.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ContractStatus } from '@prisma/client';

@Controller('contracts')
@UseGuards(JwtAuthGuard)
export class ContractsController {
    constructor(private readonly contractsService: ContractsService) {
        // Ensure upload directory exists
        const fs = require('fs');
        if (!fs.existsSync('./uploads/contracts')) {
            fs.mkdirSync('./uploads/contracts', { recursive: true });
        }
    }

    @Post()
    async create(@Body() createContractDto: CreateContractDto, @Request() req) {
        try {
            console.log('[ContractsController] Received create request');
            console.log('[ContractsController] DTO:', JSON.stringify(createContractDto, null, 2));
            console.log('[ContractsController] User:', req.user);

            const result = await this.contractsService.create(createContractDto, req.user.userId);

            console.log('[ContractsController] Contract created successfully');
            return result;
        } catch (error) {
            console.error('[ContractsController] ERROR:', error.message);
            console.error('[ContractsController] Stack:', error.stack);
            throw error;
        }
    }

    @Get()
    findAll() {
        return this.contractsService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.contractsService.findOne(id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateContractDto: UpdateContractDto) {
        return this.contractsService.update(id, updateContractDto);
    }

    // Approval Workflow Endpoints - Updated
    @Post(':id/submit-customer')
    submitCustomer(@Param('id') id: string) {
        return this.contractsService.submitForCustomerReview(id);
    }

    @Post(':id/pass-customer')
    passCustomer(@Param('id') id: string) {
        return this.contractsService.passCustomerReview(id);
    }

    @Post(':id/pass-internal')
    passInternal(@Param('id') id: string) {
        return this.contractsService.passInternalReview(id);
    }

    @Post(':id/customer-seal')
    customerSeal(@Param('id') id: string) {
        return this.contractsService.customerSeal(id);
    }

    @Post(':id/internal-seal')
    internalSeal(@Param('id') id: string) {
        return this.contractsService.internalSeal(id);
    }

    @Patch(':id/status')
    forceUpdateStatus(@Param('id') id: string, @Body('status') status: ContractStatus) {
        return this.contractsService.forceUpdateStatus(id, status);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.contractsService.remove(id);
    }

    // Document Upload
    @Post(':id/documents')
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './uploads/contracts',
            filename: (req, file, cb) => {
                // Generates a random filename to avoid conflicts and encoding issues
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
                cb(null, uniqueSuffix + extname(file.originalname));
            },
        }),
    }))
    async uploadDocument(
        @Param('id') contractId: string,
        @UploadedFile() file: Express.Multer.File,
        @Body('docType') docType: string,
        @Body('stage') stage: string,
        @Request() req,
    ) {
        // Handle potentially missing file
        if (!file) {
            throw new BadRequestException('File upload failed');
        }

        // Decode Chinese filename properly for display
        const decodedFilename = Buffer.from(file.originalname, 'latin1').toString('utf8');

        return this.contractsService.addDocument(contractId, {
            ...file,
            filename: decodedFilename,
        }, req.user.userId, stage);
    }

    // Milestones
    @Post(':id/milestones')
    addMilestone(@Param('id') id: string, @Body() data: any) {
        return this.contractsService.addMilestone(id, data);
    }

    @Patch('milestones/:mid')
    updateMilestone(@Param('mid') mid: string, @Body() data: any) {
        return this.contractsService.updateMilestone(mid, data);
    }

    @Post(':id/milestones/defaults')
    initializeDefaultMilestones(@Param('id') id: string) {
        return this.contractsService.initializeDefaultMilestones(id);
    }

    @Delete('milestones/:mid')
    deleteMilestone(@Param('mid') mid: string) {
        return this.contractsService.deleteMilestone(mid);
    }

    // Procurement Contract Endpoints
    @Post('procurement')
    async createProcurementContract(
        @Body() dto: CreateProcurementContractDto,
        @Request() req
    ) {
        return this.contractsService.createProcurementContract(dto, req.user.userId);
    }

    @Get('procurement/list')
    async getProcurementContracts() {
        return this.contractsService.findByType('PROCUREMENT');
    }

    // Upload procurement contract document for a sales contract
    @Post(':id/procurement-documents')
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './uploads/contracts',
            filename: (req, file, cb) => {
                // Generates a random filename to avoid conflicts and encoding issues
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
                cb(null, uniqueSuffix + extname(file.originalname));
            },
        }),
        limits: {
            fileSize: 10 * 1024 * 1024, // 10MB limit
        },
    }))
    async uploadProcurementDocument(
        @Param('id') salesContractId: string,
        @UploadedFile() file: Express.Multer.File,
        @Body('docType') docType: string,
        @Request() req,
    ) {
        console.log('[UploadProcurementDocument] File:', file);
        console.log('[UploadProcurementDocument] DocType:', docType);
        console.log('[UploadProcurementDocument] ContractId:', salesContractId);
        
        // Handle potentially missing file
        if (!file) {
            console.error('[UploadProcurementDocument] No file received');
            throw new BadRequestException('File upload failed');
        }

        try {
            // Decode Chinese filename properly for display
            const decodedFilename = Buffer.from(file.originalname, 'latin1').toString('utf8');
            console.log('[UploadProcurementDocument] Decoded filename:', decodedFilename);

            const result = await this.contractsService.addDocument(salesContractId, {
                ...file,
                filename: decodedFilename,
                docType: docType || 'procurement_contract',
            }, req.user.userId);
            
            console.log('[UploadProcurementDocument] Success:', result);
            return result;
        } catch (error) {
            console.error('[UploadProcurementDocument] Error:', error);
            throw error;
        }
    }
}
