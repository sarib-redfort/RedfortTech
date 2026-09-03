import { PrismaService } from '../prisma/prisma.service.js';
import { CreateContactDto } from './dto/create-contact.dto.js';
import { Contact } from './entities/contact.entity.js';
export declare class ContactService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(createContactDto: CreateContactDto): Promise<{
        message: string;
    }>;
    findAll(): Promise<Contact[]>;
    findOne(id: string): Promise<Contact>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
