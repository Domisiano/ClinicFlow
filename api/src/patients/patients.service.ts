
import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientDto } from './create-patient.dto';

@Injectable()
export class PatientsService {
    constructor(private prisma: PrismaService) { }

    async create(createPatientDto: CreatePatientDto) {
        const patientNumber = `CF-${randomUUID().slice(0, 8).toUpperCase()}`;

        return this.prisma.patient.create({
            data: {
                patientNumber,
                fullName: createPatientDto.fullName,
                phone: createPatientDto.phone,
            },
        });
    }

    async findAll() {
        return this.prisma.patient.findMany({
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    async findOne(id: string) {
        return this.prisma.patient.findUnique({
            where: { id },
        });
    }

    async search(query: string) {
        return this.prisma.patient.findMany({
            where: {
                OR: [
                    {
                        fullName: {
                            contains: query,
                            mode: 'insensitive',
                        },
                    },
                    {
                        patientNumber: {
                            contains: query,
                            mode: 'insensitive',
                        },
                    },
                ],
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
}
