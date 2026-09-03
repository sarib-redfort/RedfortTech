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
exports.CaseStudiesController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_js_1 = require("../common/guards/jwt-auth.guard.js");
const case_studies_service_js_1 = require("./case-studies.service.js");
const create_case_study_dto_js_1 = require("./dto/create-case-study.dto.js");
const update_case_study_dto_js_1 = require("./dto/update-case-study.dto.js");
const query_case_study_dto_js_1 = require("./dto/query-case-study.dto.js");
let CaseStudiesController = class CaseStudiesController {
    service;
    constructor(service) {
        this.service = service;
    }
    async getPublicCaseStudies() {
        const data = await this.service.findAllPublic();
        return {
            success: true,
            message: 'Active case studies fetched successfully.',
            data,
        };
    }
    async getAdminCaseStudies(query) {
        const data = await this.service.findAllAdmin(query);
        return {
            success: true,
            message: 'Case studies fetched successfully for admin.',
            data,
        };
    }
    async getAdminCaseStudy(id) {
        const data = await this.service.findOne(id);
        return {
            success: true,
            message: 'Case study fetched successfully.',
            data,
        };
    }
    async createCaseStudy(createDto, file) {
        const data = await this.service.create(createDto, file);
        return {
            success: true,
            message: 'Case study created successfully.',
            data,
        };
    }
    async updateCaseStudy(id, updateDto, file) {
        const data = await this.service.update(id, updateDto, file);
        return {
            success: true,
            message: 'Case study updated successfully.',
            data,
        };
    }
    async removeCaseStudy(id) {
        const data = await this.service.remove(id);
        return {
            success: true,
            message: 'Case study deleted successfully.',
            data,
        };
    }
};
exports.CaseStudiesController = CaseStudiesController;
__decorate([
    (0, common_1.Get)('public/case-studies'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CaseStudiesController.prototype, "getPublicCaseStudies", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/case-studies'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_case_study_dto_js_1.QueryCaseStudyDto]),
    __metadata("design:returntype", Promise)
], CaseStudiesController.prototype, "getAdminCaseStudies", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Get)('admin/case-studies/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CaseStudiesController.prototype, "getAdminCaseStudy", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Post)('admin/case-studies'),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image')),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_case_study_dto_js_1.CreateCaseStudyDto, Object]),
    __metadata("design:returntype", Promise)
], CaseStudiesController.prototype, "createCaseStudy", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Patch)('admin/case-studies/:id'),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image')),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_case_study_dto_js_1.UpdateCaseStudyDto, Object]),
    __metadata("design:returntype", Promise)
], CaseStudiesController.prototype, "updateCaseStudy", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard),
    (0, common_1.Delete)('admin/case-studies/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CaseStudiesController.prototype, "removeCaseStudy", null);
exports.CaseStudiesController = CaseStudiesController = __decorate([
    (0, swagger_1.ApiTags)('case-studies'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [case_studies_service_js_1.CaseStudiesService])
], CaseStudiesController);
//# sourceMappingURL=case-studies.controller.js.map