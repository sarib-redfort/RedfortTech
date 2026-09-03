"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IndustriesModule = void 0;
const common_1 = require("@nestjs/common");
const industries_service_js_1 = require("./industries.service.js");
const industries_controller_js_1 = require("./industries.controller.js");
const cloudinary_module_js_1 = require("../cloudinary/cloudinary.module.js");
let IndustriesModule = class IndustriesModule {
};
exports.IndustriesModule = IndustriesModule;
exports.IndustriesModule = IndustriesModule = __decorate([
    (0, common_1.Module)({
        imports: [cloudinary_module_js_1.CloudinaryModule],
        controllers: [industries_controller_js_1.IndustriesController],
        providers: [industries_service_js_1.IndustriesService],
        exports: [industries_service_js_1.IndustriesService],
    })
], IndustriesModule);
//# sourceMappingURL=industries.module.js.map