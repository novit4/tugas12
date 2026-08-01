import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Book {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  judul!: string;

  @Column()
  penulis!: string;

  @Column({ nullable: true })
  penerbit?: string;

  @Column({ nullable: true })
  tahunTerbit?: number;

  @Column({ nullable: true })
  genre?: string;

  @Column({ default: 0 })
  jumlahStok!: number;

  @Column({ default: true })
  tersedia!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
