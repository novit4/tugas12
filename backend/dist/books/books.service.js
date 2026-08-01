"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BooksService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const book_entity_1 = require("./entities/book.entity");
let BooksService = class BooksService {
    constructor(bookRepository) {
        this.bookRepository = bookRepository;
    }
    async findAll(search, genre) {
        const where = {};
        if (genre) {
            where.genre = genre;
        }
        if (search) {
            // Cari berdasarkan judul ATAU nama penulis
            const byJudul = await this.bookRepository.find({
                where: { ...where, judul: (0, typeorm_2.Like)(`%${search}%`) },
            });
            const byPenulis = await this.bookRepository.find({
                where: { ...where, penulis: (0, typeorm_2.Like)(`%${search}%`) },
            });
            const merged = [...byJudul, ...byPenulis].filter((book, index, arr) => arr.findIndex((b) => b.id === book.id) === index);
            return merged.sort((a, b) => b.id - a.id);
        }
        return this.bookRepository.find({ where, order: { id: 'DESC' } });
    }
    async findOne(id) {
        const book = await this.bookRepository.findOneBy({ id });
        if (!book) {
            throw new common_1.NotFoundException(`Buku dengan id ${id} tidak ditemukan`);
        }
        return book;
    }
    async create(dto) {
        const newBook = this.bookRepository.create(dto);
        return this.bookRepository.save(newBook);
    }
    async update(id, dto) {
        const book = await this.findOne(id);
        Object.assign(book, dto);
        return this.bookRepository.save(book);
    }
    async remove(id) {
        const book = await this.findOne(id);
        await this.bookRepository.remove(book);
        return { message: `Buku "${book.judul}" berhasil dihapus` };
    }
};
exports.BooksService = BooksService;
exports.BooksService = BooksService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(book_entity_1.Book)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], BooksService);
