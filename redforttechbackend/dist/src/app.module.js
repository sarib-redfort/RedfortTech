"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_module_js_1 = require("./config/config.module.js");
const prisma_module_js_1 = require("./prisma/prisma.module.js");
const auth_module_js_1 = require("./auth/auth.module.js");
const users_module_js_1 = require("./users/users.module.js");
const cloudinary_module_js_1 = require("./cloudinary/cloudinary.module.js");
const homepage_module_js_1 = require("./homepage/homepage.module.js");
const contact_module_js_1 = require("./contact/contact.module.js");
const testimonials_module_js_1 = require("./testimonials/testimonials.module.js");
const trusted_companies_module_js_1 = require("./trusted-companies/trusted-companies.module.js");
const services_module_js_1 = require("./services/services.module.js");
const industries_module_js_1 = require("./industries/industries.module.js");
const resources_module_js_1 = require("./resources/resources.module.js");
const faqs_module_js_1 = require("./faqs/faqs.module.js");
const case_studies_module_js_1 = require("./case-studies/case-studies.module.js");
const about_module_js_1 = require("./about/about.module.js");
const dashboard_module_js_1 = require("./dashboard/dashboard.module.js");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_module_js_1.ConfigModule,
            prisma_module_js_1.PrismaModule,
            users_module_js_1.UsersModule,
            auth_module_js_1.AuthModule,
            cloudinary_module_js_1.CloudinaryModule,
            homepage_module_js_1.HomepageModule,
            contact_module_js_1.ContactModule,
            testimonials_module_js_1.TestimonialsModule,
            trusted_companies_module_js_1.TrustedCompaniesModule,
            services_module_js_1.ServicesModule,
            industries_module_js_1.IndustriesModule,
            resources_module_js_1.ResourcesModule,
            faqs_module_js_1.FaqsModule,
            case_studies_module_js_1.CaseStudiesModule,
            about_module_js_1.AboutModule,
            dashboard_module_js_1.DashboardModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map