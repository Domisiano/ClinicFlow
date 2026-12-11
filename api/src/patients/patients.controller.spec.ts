
import { Test, TestingModule } from '@nestjs/testing';
import { PatientsController } from './patients.controller';
import { PatientsService } from './patients.service';

describe('PatientsController', () => {
  let controller: PatientsController;

  const patientsServiceMock = {
    create: jest.fn(),
    findAll: jest.fn(),
    search: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule =
      await Test.createTestingModule({
        controllers: [PatientsController],
        providers: [
          {
            provide: PatientsService,
            useValue: patientsServiceMock,
          },
        ],
      }).compile();

    controller = module.get<PatientsController>(
      PatientsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should create a patient', async () => {
    const dto = {
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: '1995-05-15',
      gender: 'Male',
      phone: '0700000000',
    };

    const expected = { id: 'patient-1', ...dto };

    patientsServiceMock.create.mockResolvedValue(expected);

    await expect(controller.create(dto)).resolves.toEqual(expected);

    expect(patientsServiceMock.create).toHaveBeenCalledWith(dto);
  });

  it('should retrieve all patients', async () => {
    patientsServiceMock.findAll.mockResolvedValue([]);

    await expect(controller.findAll()).resolves.toEqual([]);

    expect(patientsServiceMock.findAll).toHaveBeenCalled();
  });

  it('should search patients', async () => {
    const expected = [{ id: 'patient-1', fullName: 'John Doe' }];

    patientsServiceMock.search.mockResolvedValue(expected);

    await expect(controller.search('John')).resolves.toEqual(expected);

    expect(patientsServiceMock.search).toHaveBeenCalledWith('John');
  });

  it('should retrieve one patient', async () => {
    const expected = { id: 'patient-1', fullName: 'John Doe' };

    patientsServiceMock.findOne.mockResolvedValue(expected);

    await expect(controller.findOne('patient-1')).resolves.toEqual(expected);

    expect(patientsServiceMock.findOne).toHaveBeenCalledWith('patient-1');
  });

  it('should update a patient', async () => {
    const dto = { phone: '0700000001' };
    const expected = { id: 'patient-1', ...dto };

    patientsServiceMock.update.mockResolvedValue(expected);

    await expect(
      controller.update('patient-1', dto),
    ).resolves.toEqual(expected);

    expect(patientsServiceMock.update).toHaveBeenCalledWith(
      'patient-1',
      dto,
    );
  });
});
