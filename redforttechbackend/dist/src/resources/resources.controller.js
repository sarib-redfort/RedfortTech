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
exports.ResourcesController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_js_1 = require("../common/guards/jwt-auth.guard.js");
const resources_service_js_1 = require("./resources.service.js");
const create_resources_page_dto_js_1 = require("./dto/create-resources-page.dto.js");
const update_resources_page_dto_js_1 = require("./dto/update-resources-page.dto.js");
const create_resource_dto_js_1 = require("./dto/create-resource.dto.js");
const update_resource_dto_js_1 = require("./dto/update-resource.dto.js");
const query_resource_dto_js_1 = require("./dto/query-resource.dto.js");
let ResourcesController = class ResourcesController {
    service;
    constructor(service) {
        this.service = service;
    }
    async getPublicPage() {
        const data = await this.service.getPage();
        return {
            success: true,
            message: 'Resources page content fetched successfully.',
            data,
        };
    }
    async getPublicCards() {
        const data = await this.service.findAllCardsPublic();
        return {
            success: true,
            message: 'Active resources fetched successfully.',
            data,
        };
    }
    async getAdminPage() {
        const data = await this.service.getPage();
        return {
            success: true,
            message: 'Resources page content fetched successfully.',
            data,
        };
    }
    async createPage(createPageDto) {
        const data = await this.service.createPage(createPageDto);
        return {
            success: true,
            message: 'Resources page content created successfully.',
            data,
        };
    }
    async updatePage(updatePageDto) {
        const data = await this.service.updatePage(updatePageDto);
        return {
            success: true,
            message: 'Resources page content updated successfully.',
            data,
        };
    }
    async getAdminCards(query) {
        const data = await this.service.findAllCardsAdmin(query);
        return {
            success: true,
            message: 'Resources fetched successfully for admin.',
            data,
        };
    }
    async getAdminCard(id) {
        const data = await this.service.findOneCard(id);
        return {
            success: true,
            message: 'Resource card fetched successfully.',
            data,
        };
    }
    async createCard(createDto, files) {
        const data = await this.service.createCard(createDto, files);
        return {
            success: true,
            message: 'Resource card created successfully.',
            data,
        };
    }
    async updateCard(id, updateDto, files) {
        const data = await this.service.updateCard(id, updateDto, files);
        return {
            success: true,
            message: 'Resource card updated successfully.',
            data,
        };
    }
    async removeCard(id) {
        const data = await this.service.removeCard(id);
        return {
            success: true,
            message: 'Resource card deleted successfully.',
            data,
        };
    }
};
exports.ResourcesController = ResourcesController;
__decorate([
    (0, common_1.Get)('public/resources/page'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ResourcesController.prototype, "getPublicPage", null);
__decorate([
    (0, common_1.Get)('public/resources'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ResourcesController.prototype, "getPublicCards", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/resources/page'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ResourcesController.prototype, "getAdminPage", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Post)('admin/resources/page'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_resources_page_dto_js_1.CreateResourcesPageDto]),
    __metadata("design:returntype", Promise)
], ResourcesController.prototype, "createPage", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Patch)('admin/resources/page'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [update_resources_page_dto_js_1.UpdateResourcesPageDto]),
    __metadata("design:returntype", Promise)
], ResourcesController.prototype, "updatePage", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/resources'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_resource_dto_js_1.QueryResourceDto]),
    __metadata("design:returntype", Promise)
], ResourcesController.prototype, "getAdminCards", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/resources/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ResourcesController.prototype, "getAdminCard", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Post)('admin/resources'),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileFieldsInterceptor)([
        { name: 'authorProfileImage', maxCount: 1 },
        { name: 'featuredCoverImage', maxCount: 1 },
    ])),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_resource_dto_js_1.CreateResourceDto, Object]),
    __metadata("design:returntype", Promise)
], ResourcesController.prototype, "createCard", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Patch)('admin/resources/:id'),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileFieldsInterceptor)([
        { name: 'authorProfileImage', maxCount: 1 },
        { name: 'featuredCoverImage', maxCount: 1 },
    ])),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_resource_dto_js_1.UpdateResourceDto, Object]),
    __metadata("design:returntype", Promise)
], ResourcesController.prototype, "updateCard", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Delete)('admin/resources/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ResourcesController.prototype, "removeCard", null);
exports.ResourcesController = ResourcesController = __decorate([
    (0, swagger_1.ApiTags)('resources'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [resources_service_js_1.ResourcesService])
], ResourcesController);
//# sourceMappingURL=resources.controller.js.map