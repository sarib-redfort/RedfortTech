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
exports.FaqsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_js_1 = require("../common/guards/jwt-auth.guard.js");
const faqs_service_js_1 = require("./faqs.service.js");
const create_faq_page_dto_js_1 = require("./dto/create-faq-page.dto.js");
const update_faq_page_dto_js_1 = require("./dto/update-faq-page.dto.js");
const create_faq_dto_js_1 = require("./dto/create-faq.dto.js");
const update_faq_dto_js_1 = require("./dto/update-faq.dto.js");
const query_faq_dto_js_1 = require("./dto/query-faq.dto.js");
let FaqsController = class FaqsController {
    service;
    constructor(service) {
        this.service = service;
    }
    async getPublicPage() {
        const data = await this.service.getPage();
        return {
            success: true,
            message: 'FAQ page content fetched successfully.',
            data,
        };
    }
    async getPublicCards(query) {
        const data = await this.service.findAllCardsPublic(query);
        return {
            success: true,
            message: 'Active FAQs fetched successfully.',
            data,
        };
    }
    async getAdminPage() {
        const data = await this.service.getPage();
        return {
            success: true,
            message: 'FAQ page content fetched successfully.',
            data,
        };
    }
    async createPage(createPageDto) {
        const data = await this.service.createPage(createPageDto);
        return {
            success: true,
            message: 'FAQ page content created successfully.',
            data,
        };
    }
    async updatePage(updatePageDto) {
        const data = await this.service.updatePage(updatePageDto);
        return {
            success: true,
            message: 'FAQ page content updated successfully.',
            data,
        };
    }
    async getAdminCards(query) {
        const data = await this.service.findAllCardsAdmin(query);
        return {
            success: true,
            message: 'FAQs fetched successfully for admin.',
            data,
        };
    }
    async getAdminCard(id) {
        const data = await this.service.findOneCard(id);
        return {
            success: true,
            message: 'FAQ card fetched successfully.',
            data,
        };
    }
    async createCard(createDto) {
        const data = await this.service.createCard(createDto);
        return {
            success: true,
            message: 'FAQ card created successfully.',
            data,
        };
    }
    async updateCard(id, updateDto) {
        const data = await this.service.updateCard(id, updateDto);
        return {
            success: true,
            message: 'FAQ card updated successfully.',
            data,
        };
    }
    async removeCard(id) {
        const data = await this.service.removeCard(id);
        return {
            success: true,
            message: 'FAQ card deleted successfully.',
            data,
        };
    }
};
exports.FaqsController = FaqsController;
__decorate([
    (0, common_1.Get)('public/faqs/page'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FaqsController.prototype, "getPublicPage", null);
__decorate([
    (0, common_1.Get)('public/faqs'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_faq_dto_js_1.PublicQueryFaqDto]),
    __metadata("design:returntype", Promise)
], FaqsController.prototype, "getPublicCards", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/faqs/page'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FaqsController.prototype, "getAdminPage", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Post)('admin/faqs/page'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_faq_page_dto_js_1.CreateFaqPageDto]),
    __metadata("design:returntype", Promise)
], FaqsController.prototype, "createPage", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Patch)('admin/faqs/page'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [update_faq_page_dto_js_1.UpdateFaqPageDto]),
    __metadata("design:returntype", Promise)
], FaqsController.prototype, "updatePage", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/faqs'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_faq_dto_js_1.QueryFaqDto]),
    __metadata("design:returntype", Promise)
], FaqsController.prototype, "getAdminCards", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/faqs/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FaqsController.prototype, "getAdminCard", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Post)('admin/faqs'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_faq_dto_js_1.CreateFaqDto]),
    __metadata("design:returntype", Promise)
], FaqsController.prototype, "createCard", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Patch)('admin/faqs/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_faq_dto_js_1.UpdateFaqDto]),
    __metadata("design:returntype", Promise)
], FaqsController.prototype, "updateCard", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Delete)('admin/faqs/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FaqsController.prototype, "removeCard", null);
exports.FaqsController = FaqsController = __decorate([
    (0, swagger_1.ApiTags)('faqs'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [faqs_service_js_1.FaqsService])
], FaqsController);
//# sourceMappingURL=faqs.controller.js.map