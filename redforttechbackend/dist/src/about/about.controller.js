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
exports.AboutController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_js_1 = require("../common/guards/jwt-auth.guard.js");
const about_service_js_1 = require("./about.service.js");
const create_about_page_dto_js_1 = require("./dto/create-about-page.dto.js");
const update_about_page_dto_js_1 = require("./dto/update-about-page.dto.js");
const create_about_card_dto_js_1 = require("./dto/create-about-card.dto.js");
const update_about_card_dto_js_1 = require("./dto/update-about-card.dto.js");
let AboutController = class AboutController {
    service;
    constructor(service) {
        this.service = service;
    }
    async getPublicAboutPage() {
        const data = await this.service.getAboutPage();
        return {
            success: true,
            message: 'About page content fetched successfully.',
            data,
        };
    }
    async getPublicAboutCards() {
        const data = await this.service.findAllAboutCards();
        return {
            success: true,
            message: 'About cards fetched successfully.',
            data,
        };
    }
    async getAdminAboutPage() {
        const data = await this.service.getAboutPage();
        return {
            success: true,
            message: 'About page content fetched successfully.',
            data,
        };
    }
    async createAboutPage(createDto, file) {
        const data = await this.service.createAboutPage(createDto, file);
        return {
            success: true,
            message: 'About page content created successfully.',
            data,
        };
    }
    async updateAboutPage(updateDto, file) {
        const data = await this.service.updateAboutPage(updateDto, file);
        return {
            success: true,
            message: 'About page content updated successfully.',
            data,
        };
    }
    async getAdminAboutCards() {
        const data = await this.service.findAllAboutCards();
        return {
            success: true,
            message: 'About cards fetched successfully.',
            data,
        };
    }
    async createAboutCard(createDto, file) {
        const data = await this.service.createAboutCard(createDto, file);
        return {
            success: true,
            message: 'About card created successfully.',
            data,
        };
    }
    async updateAboutCard(id, updateDto, file) {
        const data = await this.service.updateAboutCard(id, updateDto, file);
        return {
            success: true,
            message: 'About card updated successfully.',
            data,
        };
    }
    async removeAboutCard(id) {
        const data = await this.service.removeAboutCard(id);
        return {
            success: true,
            message: 'About card deleted successfully.',
            data,
        };
    }
};
exports.AboutController = AboutController;
__decorate([
    (0, common_1.Get)('public/about-page'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AboutController.prototype, "getPublicAboutPage", null);
__decorate([
    (0, common_1.Get)('public/about-cards'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AboutController.prototype, "getPublicAboutCards", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/about-page'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AboutController.prototype, "getAdminAboutPage", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Post)('admin/about-page'),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image')),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_about_page_dto_js_1.CreateAboutPageDto, Object]),
    __metadata("design:returntype", Promise)
], AboutController.prototype, "createAboutPage", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Patch)('admin/about-page'),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image')),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [update_about_page_dto_js_1.UpdateAboutPageDto, Object]),
    __metadata("design:returntype", Promise)
], AboutController.prototype, "updateAboutPage", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/about-cards'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AboutController.prototype, "getAdminAboutCards", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Post)('admin/about-cards'),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image')),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_about_card_dto_js_1.CreateAboutCardDto, Object]),
    __metadata("design:returntype", Promise)
], AboutController.prototype, "createAboutCard", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Patch)('admin/about-cards/:id'),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image')),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_about_card_dto_js_1.UpdateAboutCardDto, Object]),
    __metadata("design:returntype", Promise)
], AboutController.prototype, "updateAboutCard", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Delete)('admin/about-cards/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AboutController.prototype, "removeAboutCard", null);
exports.AboutController = AboutController = __decorate([
    (0, swagger_1.ApiTags)('about'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [about_service_js_1.AboutService])
], AboutController);
//# sourceMappingURL=about.controller.js.map