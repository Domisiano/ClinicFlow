
import {
    Body,
    Controller,
    Get,
    Param,
    Post,
    Patch,
    Query,
    BadRequestException,
    UseGuards,
} from '@nestjs/common';

import { Role } from '@prisma/client';
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('patients')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PatientsController {
    constructor(private readonly patientsService: PatientsService) { }

    // Register a new patient
    @Post()
    @Roles(Role.ADMIN, Role.RECEPTIONIST)
    create(@Body() dto: CreatePatientDto) {
        return this.patientsService.create(dto);
    }

    // Get all patients
    @Get()
    @Roles(Role.ADMIN, Role.DOCTOR, Role.RECEPTIONIST)
    findAll() {
        return this.patientsService.findAll();
    }

    // Search patients by name or patient number
    @Get('search')
    @Roles(Role.ADMIN, Role.DOCTOR, Role.RECEPTIONIST)
    search(@Query('q') query: string) {
        if (!query?.trim()) {
            throw new BadRequestException('Search query is required.');
        }

        return this.patientsService.search(query.trim());
    }

    // Get one patient
    @Get(':id')
    @Roles(Role.ADMIN, Role.DOCTOR, Role.RECEPTIONIST)
    findOne(@Param('id') id: string) {
        return this.patientsService.findOne(id);
    }

    // Update patient details
    @Patch(':id')
    @Roles(Role.ADMIN, Role.DOCTOR, Role.RECEPTIONIST)
    update(
        @Param('id') id: string,
        @Body() dto: Partial<CreatePatientDto>,
    ) {
        return this.patientsService.update(id, dto);
    }
}
