"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HomepageModule = void 0;
const common_1 = require("@nestjs/common");
const homepage_controller_js_1 = require("./homepage.controller.js");
const homepage_service_js_1 = require("./homepage.service.js");
const cloudinary_module_js_1 = require("../cloudinary/cloudinary.module.js");
let HomepageModule = class HomepageModule {
};
exports.HomepageModule = HomepageModule;
exports.HomepageModule = HomepageModule = __decorate([
    (0, common_1.Module)({
        imports: [cloudinary_module_js_1.CloudinaryModule],
        controllers: [homepage_controller_js_1.HomepageController],
        providers: [homepage_service_js_1.HomepageService],
    })
], HomepageModule);
//# sourceMappingURL=homepage.module.js.map