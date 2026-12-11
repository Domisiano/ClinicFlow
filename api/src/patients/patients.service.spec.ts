
import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PatientsService } from './patients.service';
import { PrismaService } from '../prisma/prisma.service';

describe('PatientsService', () => {
  let service: PatientsService;

  const prismaMock = {
    patient: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };

  const validPatient = {
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: '1995-05-15',
    gender: 'Male',
    phone: '0700000000',
    email: 'john@example.com',
    address: 'Luwero',
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule =
      await Test.createTestingModule({
        providers: [
          PatientsService,
          {
            provide: PrismaService,
            useValue: prismaMock,
          },
        ],
      }).compile();

    service = module.get<PatientsService>(PatientsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should register a patient successfully', async () => {
    prismaMock.patient.findFirst.mockResolvedValue(null);
    prismaMock.patient.create.mockImplementation(({ data }) =>
      Promise.resolve(data),
    );

    const result = await service.create(validPatient);

    expect(result.fullName).toBe('John Doe');
    expect(result.patientNumber).toMatch(/^CLF-\d{4}-[A-F0-9]{12}$/);
    expect(prismaMock.patient.create).toHaveBeenCalledTimes(1);
  });

  it('should reject missing required information', async () => {
    await expect(
      service.create({
        ...validPatient,
        firstName: '',
      }),
    ).rejects.toThrow(BadRequestException);

    expect(prismaMock.patient.create).not.toHaveBeenCalled();
  });

  it('should reject an invalid date of birth', async () => {
    await expect(
      service.create({
        ...validPatient,
        dateOfBirth: 'invalid-date',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should reject a future date of birth', async () => {
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);

    await expect(
      service.create({
        ...validPatient,
        dateOfBirth: futureDate.toISOString(),
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should reject an existing phone number', async () => {
    prismaMock.patient.findFirst.mockResolvedValue({
      id: 'existing-patient',
      phone: validPatient.phone,
    });

    await expect(
      service.create(validPatient),
    ).rejects.toThrow(ConflictException);

    expect(prismaMock.patient.create).not.toHaveBeenCalled();
  });

  it('should retry when a patient number already exists', async () => {
    prismaMock.patient.findFirst.mockResolvedValue(null);

    const collisionError =
      new Prisma.PrismaClientKnownRequestError(
        'Unique constraint failed',
        {
          code: 'P2002',
          clientVersion: '6.19.3',
          meta: { target: ['patientNumber'] },
        },
      );

    prismaMock.patient.create
      .mockRejectedValueOnce(collisionError)
      .mockImplementationOnce(({ data }) =>
        Promise.resolve(data),
      );

    const result = await service.create(validPatient);

    expect(result.fullName).toBe('John Doe');
    expect(prismaMock.patient.create).toHaveBeenCalledTimes(2);
  });

  it('should retrieve all patients', async () => {
    prismaMock.patient.findMany.mockResolvedValue([]);

    const result = await service.findAll();

    expect(result).toEqual([]);
    expect(prismaMock.patient.findMany).toHaveBeenCalled();
  });

  it('should reject when a patient does not exist', async () => {
    prismaMock.patient.findUnique.mockResolvedValue(null);

    await expect(
      service.findOne('missing-id'),
    ).rejects.toThrow('Patient not found.');
  });

  it('should search patients', async () => {
    const expected = [
      { id: 'patient-1', fullName: 'John Doe' },
    ];

    prismaMock.patient.findMany.mockResolvedValue(expected);

    const result = await service.search('John');

    expect(result).toEqual(expected);
    expect(prismaMock.patient.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [
            {
              fullName: {
                contains: 'John',
                mode: 'insensitive',
              },
            },
            {
              patientNumber: {
                contains: 'John',
                mode: 'insensitive',
              },
            },
          ],
        },
      }),
    );
  });

  it('should update a patient successfully', async () => {
    const existingPatient = {
      id: 'patient-1',
      firstName: 'John',
      lastName: 'Doe',
      phone: '0700000000',
    };

    const updatedPatient = {
      ...existingPatient,
      firstName: 'James',
      fullName: 'James Doe',
    };

    prismaMock.patient.findUnique.mockResolvedValue(existingPatient);
    prismaMock.patient.update.mockResolvedValue(updatedPatient);

    const result = await service.update('patient-1', {
      firstName: 'James',
    });

    expect(result).toEqual(updatedPatient);
    expect(prismaMock.patient.update).toHaveBeenCalled();
  });

  it('should reject an update with an already-used phone number', async () => {
    prismaMock.patient.findUnique.mockResolvedValue({
      id: 'patient-1',
      firstName: 'John',
      lastName: 'Doe',
    });

    prismaMock.patient.findFirst.mockResolvedValue({
      id: 'patient-2',
      phone: '0700000001',
    });

    await expect(
      service.update('patient-1', {
        phone: '0700000001',
      }),
    ).rejects.toThrow(ConflictException);

    expect(prismaMock.patient.update).not.toHaveBeenCalled();
  });
});
