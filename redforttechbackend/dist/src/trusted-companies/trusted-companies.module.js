"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrustedCompaniesModule = void 0;
const common_1 = require("@nestjs/common");
const trusted_companies_service_js_1 = require("./trusted-companies.service.js");
const trusted_companies_controller_js_1 = require("./trusted-companies.controller.js");
let TrustedCompaniesModule = class TrustedCompaniesModule {
};
exports.TrustedCompaniesModule = TrustedCompaniesModule;
exports.TrustedCompaniesModule = TrustedCompaniesModule = __decorate([
    (0, common_1.Module)({
        controllers: [trusted_companies_controller_js_1.TrustedCompaniesController],
        providers: [trusted_companies_service_js_1.TrustedCompaniesService],
        exports: [trusted_companies_service_js_1.TrustedCompaniesService],
    })
], TrustedCompaniesModule);
//# sourceMappingURL=trusted-companies.module.js.map