import { ContactService } from './contact.service.js';
import { CreateContactDto } from './dto/create-contact.dto.js';
export declare class ContactController {
    private readonly contactService;
    constructor(contactService: ContactService);
    create(createContactDto: CreateContactDto): Promise<{
        message: string;
    }>;
    findAll(): Promise<import("./entities/contact.entity.js").Contact[]>;
    findOne(id: string): Promise<import("./entities/contact.entity.js").Contact>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
