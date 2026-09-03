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
exports.IndustriesController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_js_1 = require("../common/guards/jwt-auth.guard.js");
const industries_service_js_1 = require("./industries.service.js");
const create_industries_page_dto_js_1 = require("./dto/create-industries-page.dto.js");
const update_industries_page_dto_js_1 = require("./dto/update-industries-page.dto.js");
const create_industry_dto_js_1 = require("./dto/create-industry.dto.js");
const update_industry_dto_js_1 = require("./dto/update-industry.dto.js");
const query_industry_dto_js_1 = require("./dto/query-industry.dto.js");
let IndustriesController = class IndustriesController {
    service;
    constructor(service) {
        this.service = service;
    }
    async getPublicPage() {
        const data = await this.service.getPage();
        return {
            success: true,
            message: 'Industries page content fetched successfully.',
            data,
        };
    }
    async getPublicCards() {
        const data = await this.service.findAllCardsPublic();
        return {
            success: true,
            message: 'Active industries fetched successfully.',
            data,
        };
    }
    async getAdminPage() {
        const data = await this.service.getPage();
        return {
            success: true,
            message: 'Industries page content fetched successfully.',
            data,
        };
    }
    async createPage(createPageDto) {
        const data = await this.service.createPage(createPageDto);
        return {
            success: true,
            message: 'Industries page content created successfully.',
            data,
        };
    }
    async updatePage(updatePageDto) {
        const data = await this.service.updatePage(updatePageDto);
        return {
            success: true,
            message: 'Industries page content updated successfully.',
            data,
        };
    }
    async getAdminCards(query) {
        const data = await this.service.findAllCardsAdmin(query);
        return {
            success: true,
            message: 'Industries fetched successfully for admin.',
            data,
        };
    }
    async getAdminCard(id) {
        const data = await this.service.findOneCard(id);
        return {
            success: true,
            message: 'Industry card fetched successfully.',
            data,
        };
    }
    async createCard(createDto, file) {
        const data = await this.service.createCard(createDto, file);
        return {
            success: true,
            message: 'Industry card created successfully.',
            data,
        };
    }
    async updateCard(id, updateDto, file) {
        const data = await this.service.updateCard(id, updateDto, file);
        return {
            success: true,
            message: 'Industry card updated successfully.',
            data,
        };
    }
    async removeCard(id) {
        const data = await this.service.removeCard(id);
        return {
            success: true,
            message: 'Industry card deleted successfully.',
            data,
        };
    }
};
exports.IndustriesController = IndustriesController;
__decorate([
    (0, common_1.Get)('public/industries/page'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], IndustriesController.prototype, "getPublicPage", null);
__decorate([
    (0, common_1.Get)('public/industries'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], IndustriesController.prototype, "getPublicCards", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/industries/page'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], IndustriesController.prototype, "getAdminPage", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Post)('admin/industries/page'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_industries_page_dto_js_1.CreateIndustriesPageDto]),
    __metadata("design:returntype", Promise)
], IndustriesController.prototype, "createPage", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Patch)('admin/industries/page'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [update_industries_page_dto_js_1.UpdateIndustriesPageDto]),
    __metadata("design:returntype", Promise)
], IndustriesController.prototype, "updatePage", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/industries'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_industry_dto_js_1.QueryIndustryDto]),
    __metadata("design:returntype", Promise)
], IndustriesController.prototype, "getAdminCards", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/industries/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], IndustriesController.prototype, "getAdminCard", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Post)('admin/industries'),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image')),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_industry_dto_js_1.CreateIndustryDto, Object]),
    __metadata("design:returntype", Promise)
], IndustriesController.prototype, "createCard", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Patch)('admin/industries/:id'),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image')),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_industry_dto_js_1.UpdateIndustryDto, Object]),
    __metadata("design:returntype", Promise)
], IndustriesController.prototype, "updateCard", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Delete)('admin/industries/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], IndustriesController.prototype, "removeCard", null);
exports.IndustriesController = IndustriesController = __decorate([
    (0, swagger_1.ApiTags)('industries'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [industries_service_js_1.IndustriesService])
], IndustriesController);
//# sourceMappingURL=industries.controller.js.map