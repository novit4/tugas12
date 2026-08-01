import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { Book } from './entities/book.entity';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private readonly bookRepository: Repository<Book>,
  ) {}

  async findAll(search?: string, genre?: string) {
    const where: any = {};

    if (genre) {
      where.genre = genre;
    }

    if (search) {
      // Cari berdasarkan judul ATAU nama penulis
      const byJudul = await this.bookRepository.find({
        where: { ...where, judul: Like(`%${search}%`) },
      });
      const byPenulis = await this.bookRepository.find({
        where: { ...where, penulis: Like(`%${search}%`) },
      });
      const merged = [...byJudul, ...byPenulis].filter(
        (book, index, arr) => arr.findIndex((b) => b.id === book.id) === index,
      );
      return merged.sort((a, b) => b.id - a.id);
    }

    return this.bookRepository.find({ where, order: { id: 'DESC' } });
  }

  async findOne(id: number) {
    const book = await this.bookRepository.findOneBy({ id });
    if (!book) {
      throw new NotFoundException(`Buku dengan id ${id} tidak ditemukan`);
    }
    return book;
  }

  async create(dto: CreateBookDto) {
    const newBook = this.bookRepository.create(dto);
    return this.bookRepository.save(newBook);
  }

  async update(id: number, dto: UpdateBookDto) {
    const book = await this.findOne(id);
    Object.assign(book, dto);
    return this.bookRepository.save(book);
  }

  async remove(id: number) {
    const book = await this.findOne(id);
    await this.bookRepository.remove(book);
    return { message: `Buku "${book.judul}" berhasil dihapus` };
  }
}
