
import {
    Injectable,
    NotFoundException,
    BadRequestException,
    ConflictException,
} from '@nestjs/common';

import {
    AppointmentStatus,
    JourneyStageType,
    JourneyStageStatus,
    Prisma,
} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CheckInService {
    constructor(private readonly prisma: PrismaService) { }

    async checkIn(appointmentId: string) {
        const appointment = await this.prisma.appointment.findUnique({
            where: { id: appointmentId },
            include: {
                patient: true,
                department: true,
                visit: true,
            },
        });

        if (!appointment) {
            throw new NotFoundException('Appointment not found');
        }

        if (appointment.status !== AppointmentStatus.SCHEDULED) {
            throw new BadRequestException(
                'Only scheduled appointments can be checked in',
            );
        }

        if (appointment.visit) {
            throw new ConflictException(
                'This appointment has already been checked in',
            );
        }

        try {
            return await this.prisma.$transaction(async (tx) => {
                // Create the patient visit
                const visit = await tx.patientVisit.create({
                    data: {
                        patientId: appointment.patientId,
                        appointmentId: appointment.id,
                    },
                });

                // Add the patient to the department queue
                await tx.queueEntry.create({
                    data: {
                        visitId: visit.id,
                        departmentId: appointment.departmentId,
                        status: 'WAITING',
                    },
                });

                // Initialize the patient's journey stages
                const stages = [
                    JourneyStageType.REGISTRATION,
                    JourneyStageType.TRIAGE,
                    JourneyStageType.CONSULTATION,
                    JourneyStageType.LABORATORY,
                    JourneyStageType.PHARMACY,
                    JourneyStageType.CHECKOUT,
                ];

                await tx.journeyStage.createMany({
                    data: stages.map((stage) => ({
                        visitId: visit.id,
                        stage,
                        status:
                            stage === JourneyStageType.REGISTRATION
                                ? JourneyStageStatus.IN_PROGRESS
                                : JourneyStageStatus.PENDING,
                    })),
                });

                // Return the complete check-in record
                return tx.patientVisit.findUnique({
                    where: { id: visit.id },
                    include: {
                        patient: true,
                        appointment: {
                            include: {
                                department: true,
                            },
                        },
                        queueEntries: {
                            include: {
                                department: true,
                            },
                        },
                        journeyStages: true,
                    },
                });
            });
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                throw new ConflictException(
                    'This appointment has already been checked in',
                );
            }

            throw error;
        }
    }
}
