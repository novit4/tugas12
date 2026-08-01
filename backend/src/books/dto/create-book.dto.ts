import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty({ message: 'Judul buku wajib diisi' })
  judul!: string;

  @IsString()
  @IsNotEmpty({ message: 'Nama penulis wajib diisi' })
  penulis!: string;

  @IsOptional()
  @IsString()
  penerbit?: string;

  @IsOptional()
  @IsInt()
  tahunTerbit?: number;

  @IsOptional()
  @IsString()
  genre?: string;

  @IsOptional()
  @IsInt()
  @Min(0, { message: 'Stok tidak boleh negatif' })
  jumlahStok?: number;

  @IsOptional()
  @IsBoolean()
  tersedia?: boolean;
}
