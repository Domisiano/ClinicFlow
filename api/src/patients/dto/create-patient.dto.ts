export class CreatePatientDto {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  phone: string;

  email?: string;
  address?: string;

  emergencyContactName?: string;
  emergencyContactPhone?: string;
}