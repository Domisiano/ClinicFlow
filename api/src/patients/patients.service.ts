
import {
    Injectable,
    BadRequestException,
    ConflictException,
    NotFoundException,
} from '@nestjs/common';

import { randomBytes } from 'crypto';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';

@Injectable()
export class PatientsService {
    constructor(private readonly prisma: PrismaService) { }

    private generatePatientNumber(): string {
    const year = new Date().getFullYear();
    const code = randomBytes(6).toString('hex').toUpperCase();

    return `CLF-${year}-${code}`;
}

    async create(dto: CreatePatientDto) {
        const {
            firstName,
            lastName,
            dateOfBirth,
            gender,
            phone,
            email,
            address,
            emergencyContactName,
            emergencyContactPhone,
        } = dto;

        if (
            !firstName?.trim() ||
            !lastName?.trim() ||
            !dateOfBirth ||
            !gender?.trim() ||
            !phone?.trim()
        ) {
            throw new BadRequestException(
                'Required patient information is missing.',
            );
        }

        const dob = new Date(dateOfBirth);

        if (Number.isNaN(dob.getTime()) || dob > new Date()) {
            throw new BadRequestException('Invalid date of birth.');
        }

        const existingPatient = await this.prisma.patient.findFirst({
            where: { phone: phone.trim() },
        });

        if (existingPatient) {
            throw new ConflictException(
                'A patient with this phone number already exists.',
            );
        }

        for (let attempt = 1; attempt <= 5; attempt++) {
    try {
        return await this.prisma.patient.create({
            data: {
                patientNumber: this.generatePatientNumber(),
                fullName: `${firstName.trim()} ${lastName.trim()}`,
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                dateOfBirth: dob,
                gender: gender.trim(),
                phone: phone.trim(),
                email: email?.trim() || null,
                address: address?.trim() || null,
                emergencyContactName:
                    emergencyContactName?.trim() || null,
                emergencyContactPhone:
                    emergencyContactPhone?.trim() || null,
            },
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2002'
        ) {
            const target = error.meta?.target;
            const fields = Array.isArray(target)
                ? target
                : [target];

            if (fields.includes('patientNumber') && attempt < 5) {
                continue;
            }

            if (fields.includes('phone')) {
                throw new ConflictException(
                    'A patient with this phone number already exists.',
                );
            }
        }

        throw error;
    }
}

throw new ConflictException(
    'Unable to generate a unique patient number. Please try again.',
);
    }

    async findAll() {
        return this.prisma.patient.findMany({
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: string) {
        const patient = await this.prisma.patient.findUnique({
            where: { id },
        });

        if (!patient) {
            throw new NotFoundException('Patient not found.');
        }

        return patient;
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
            orderBy: { createdAt: 'desc' },
        });
    }

    async update(id: string, dto: Partial<CreatePatientDto>) {
        const patient = await this.findOne(id);

        const data: Prisma.PatientUpdateInput = {};

        if (dto.firstName !== undefined) {
            data.firstName = dto.firstName.trim();
        }

        if (dto.lastName !== undefined) {
            data.lastName = dto.lastName.trim();
        }

        if (dto.firstName !== undefined || dto.lastName !== undefined) {
            data.fullName = `${dto.firstName ?? patient.firstName ?? ''} ${dto.lastName ?? patient.lastName ?? ''
                }`.trim();
        }

        if (dto.dateOfBirth !== undefined) {
            const dob = new Date(dto.dateOfBirth);

            if (Number.isNaN(dob.getTime()) || dob > new Date()) {
                throw new BadRequestException('Invalid date of birth.');
            }

            data.dateOfBirth = dob;
        }

        if (dto.gender !== undefined) {
            data.gender = dto.gender.trim();
        }

        if (dto.phone !== undefined) {
            const phone = dto.phone.trim();

            const existingPatient = await this.prisma.patient.findFirst({
                where: {
                    phone,
                    NOT: { id },
                },
            });

            if (existingPatient) {
                throw new ConflictException(
                    'Another patient already uses this phone number.',
                );
            }

            data.phone = phone;
        }

        if (dto.email !== undefined) {
            data.email = dto.email.trim() || null;
        }

        if (dto.address !== undefined) {
            data.address = dto.address.trim() || null;
        }

        if (dto.emergencyContactName !== undefined) {
            data.emergencyContactName =
                dto.emergencyContactName.trim() || null;
        }

        if (dto.emergencyContactPhone !== undefined) {
            data.emergencyContactPhone =
                dto.emergencyContactPhone.trim() || null;
        }

        return this.prisma.patient.update({
            where: { id },
            data,
        });
    }
}
