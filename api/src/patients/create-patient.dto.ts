
import {
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    Matches,
} from 'class-validator';

export class CreatePatientDto {
    @IsString()
    @IsNotEmpty({ message: 'Patient name is required' })
    @MaxLength(100)
    fullName: string;

    @IsOptional()
    @IsString()
    @Matches(/^\+?[0-9\s()-]{7,20}$/, {
        message: 'Enter a valid phone number',
    })
    phone?: string;
}
