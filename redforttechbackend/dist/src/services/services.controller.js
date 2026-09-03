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
exports.ServicesController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_js_1 = require("../common/guards/jwt-auth.guard.js");
const services_service_js_1 = require("./services.service.js");
const create_services_page_dto_js_1 = require("./dto/create-services-page.dto.js");
const update_services_page_dto_js_1 = require("./dto/update-services-page.dto.js");
const create_service_dto_js_1 = require("./dto/create-service.dto.js");
const update_service_dto_js_1 = require("./dto/update-service.dto.js");
const query_service_dto_js_1 = require("./dto/query-service.dto.js");
let ServicesController = class ServicesController {
    service;
    constructor(service) {
        this.service = service;
    }
    async getPublicPage() {
        const data = await this.service.getPage();
        return {
            success: true,
            message: 'Services page content fetched successfully.',
            data,
        };
    }
    async getPublicCards() {
        const data = await this.service.findAllCardsPublic();
        return {
            success: true,
            message: 'Active services fetched successfully.',
            data,
        };
    }
    async getAdminPage() {
        const data = await this.service.getPage();
        return {
            success: true,
            message: 'Services page content fetched successfully.',
            data,
        };
    }
    async createPage(createPageDto) {
        const data = await this.service.createPage(createPageDto);
        return {
            success: true,
            message: 'Services page content created successfully.',
            data,
        };
    }
    async updatePage(updatePageDto) {
        const data = await this.service.updatePage(updatePageDto);
        return {
            success: true,
            message: 'Services page content updated successfully.',
            data,
        };
    }
    async getAdminCards(query) {
        const data = await this.service.findAllCardsAdmin(query);
        return {
            success: true,
            message: 'Services fetched successfully for admin.',
            data,
        };
    }
    async getAdminCard(id) {
        const data = await this.service.findOneCard(id);
        return {
            success: true,
            message: 'Service card fetched successfully.',
            data,
        };
    }
    async createCard(createDto, file) {
        const data = await this.service.createCard(createDto, file);
        return {
            success: true,
            message: 'Service card created successfully.',
            data,
        };
    }
    async updateCard(id, updateDto, file) {
        const data = await this.service.updateCard(id, updateDto, file);
        return {
            success: true,
            message: 'Service card updated successfully.',
            data,
        };
    }
    async removeCard(id) {
        const data = await this.service.removeCard(id);
        return {
            success: true,
            message: 'Service card deleted successfully.',
            data,
        };
    }
};
exports.ServicesController = ServicesController;
__decorate([
    (0, common_1.Get)('public/services/page'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "getPublicPage", null);
__decorate([
    (0, common_1.Get)('public/services'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "getPublicCards", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/services/page'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "getAdminPage", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Post)('admin/services/page'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_services_page_dto_js_1.CreateServicesPageDto]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "createPage", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Patch)('admin/services/page'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [update_services_page_dto_js_1.UpdateServicesPageDto]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "updatePage", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/services'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_service_dto_js_1.QueryServiceDto]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "getAdminCards", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/services/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "getAdminCard", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Post)('admin/services'),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image')),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_service_dto_js_1.CreateServiceDto, Object]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "createCard", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Patch)('admin/services/:id'),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image')),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_service_dto_js_1.UpdateServiceDto, Object]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "updateCard", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Delete)('admin/services/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "removeCard", null);
exports.ServicesController = ServicesController = __decorate([
    (0, swagger_1.ApiTags)('services'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [services_service_js_1.ServicesService])
], ServicesController);
//# sourceMappingURL=services.controller.js.map