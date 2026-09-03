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
exports.TrustedCompaniesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_js_1 = require("../common/guards/jwt-auth.guard.js");
const trusted_companies_service_js_1 = require("./trusted-companies.service.js");
const create_trusted_company_dto_js_1 = require("./dto/create-trusted-company.dto.js");
const update_trusted_company_dto_js_1 = require("./dto/update-trusted-company.dto.js");
const query_trusted_company_dto_js_1 = require("./dto/query-trusted-company.dto.js");
let TrustedCompaniesController = class TrustedCompaniesController {
    service;
    constructor(service) {
        this.service = service;
    }
    async getPublicCompanies() {
        const data = await this.service.findAllPublic();
        return {
            success: true,
            message: 'Active trusted companies fetched successfully.',
            data,
        };
    }
    async getAdminCompanies(query) {
        const data = await this.service.findAllAdmin(query);
        return {
            success: true,
            message: 'Trusted companies fetched successfully for admin.',
            data,
        };
    }
    async getAdminCompany(id) {
        const data = await this.service.findOne(id);
        return {
            success: true,
            message: 'Trusted company fetched successfully.',
            data,
        };
    }
    async createCompany(createDto) {
        const data = await this.service.create(createDto);
        return {
            success: true,
            message: 'Trusted company created successfully.',
            data,
        };
    }
    async updateCompany(id, updateDto) {
        const data = await this.service.update(id, updateDto);
        return {
            success: true,
            message: 'Trusted company updated successfully.',
            data,
        };
    }
    async removeCompany(id) {
        const data = await this.service.remove(id);
        return {
            success: true,
            message: 'Trusted company deleted successfully.',
            data,
        };
    }
};
exports.TrustedCompaniesController = TrustedCompaniesController;
__decorate([
    (0, common_1.Get)('public/trusted-companies'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TrustedCompaniesController.prototype, "getPublicCompanies", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/trusted-companies'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_trusted_company_dto_js_1.QueryTrustedCompanyDto]),
    __metadata("design:returntype", Promise)
], TrustedCompaniesController.prototype, "getAdminCompanies", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/trusted-companies/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TrustedCompaniesController.prototype, "getAdminCompany", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Post)('admin/trusted-companies'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_trusted_company_dto_js_1.CreateTrustedCompanyDto]),
    __metadata("design:returntype", Promise)
], TrustedCompaniesController.prototype, "createCompany", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Patch)('admin/trusted-companies/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_trusted_company_dto_js_1.UpdateTrustedCompanyDto]),
    __metadata("design:returntype", Promise)
], TrustedCompaniesController.prototype, "updateCompany", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Delete)('admin/trusted-companies/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TrustedCompaniesController.prototype, "removeCompany", null);
exports.TrustedCompaniesController = TrustedCompaniesController = __decorate([
    (0, swagger_1.ApiTags)('trusted-companies'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [trusted_companies_service_js_1.TrustedCompaniesService])
], TrustedCompaniesController);
//# sourceMappingURL=trusted-companies.controller.js.map