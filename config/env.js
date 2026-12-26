import "dotenv/config";
import {z} from "zod";
const portSchema=z.coerce.number().min(1).max(65535).default(3000)
export const PORT=portSchema.parse(process.env.PORT);
const mongoUrlSchema=z.string();
export const MONGO_URL=mongoUrlSchema.parse(process.env.MONGO_URL);
const accessSecretKeySchema=z.string();
export const ACCESS_SECRET_KEY=accessSecretKeySchema.parse(process.env.ACCESS_SECRET_KEY)
const refreshSecretKeySchema=z.string();
export const REFRESH_SECRET_KEY=refreshSecretKeySchema.parse(process.env.REFRESH_SECRET_KEY)
const invitationSecretKeySchema=z.string();
export const INVITATION_SECRET_KEY=invitationSecretKeySchema.parse(process.env.INVITATION_SECRET_KEY)
const mailUserSchema=z.string();
export const MAIL_USER=mailUserSchema.parse(process.env.MAIL_USER)
const mailPassSchema=z.string();
export const MAIL_PASS=mailPassSchema.parse(process.env.MAIL_PASS)
const adminPass=z.string();
export const ADMIN_PASSWORD=adminPass.parse(process.env.ADMIN_PASSWORD)