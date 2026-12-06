
import {
    Body,
    Controller,
    Get,
    Param,
    Post,
    NotFoundException,
    Query,
    BadRequestException,
} from '@nestjs/common';

import { PatientsService } from './patients.service';
import { CreatePatientDto } from './create-patient.dto';

@Controller('patients')
export class PatientsController {
    constructor(private patientsService: PatientsService) { }

    @Post()
    create(@Body() createPatientDto: CreatePatientDto) {
        return this.patientsService.create(createPatientDto);
    }

    @Get()
    findAll() {
        return this.patientsService.findAll();
    }

    // Keep this route before @Get(':id')
    @Get('search')
    search(@Query('q') query: string) {
        if (!query || !query.trim()) {
            throw new BadRequestException(
                'Please provide a search term using ?q=',
            );
        }

        return this.patientsService.search(query.trim());
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        const patient = await this.patientsService.findOne(id);

        if (!patient) {
            throw new NotFoundException('Patient not found');
        }

        return patient;
    }
}
