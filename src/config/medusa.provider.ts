import Medusa from "@medusajs/js-sdk";

export const MEDUSA_SDK = "MEDUSA_SDK";

export const MedusaProvider = {
    provide: MEDUSA_SDK,
    useFactory: () => {
        return new Medusa({
            baseUrl: process.env.MEDUSA_BASE_URL || "http://localhost:9000",
            apiKey: process.env.MEDUSA_API_SECRET_KEY,
        });
    },
};
