import express from "express";
import { PORT } from "./config/env.js";
import { router } from "./routes/reportCardRoutes.js";
import cookieParser from "cookie-parser";
import requestIp from "request-ip"
import { dbClient } from "./config/dbClient.js";
import path from "path";
import { fileURLToPath } from "url";
const app=express();
app.set("view engine","ejs")
app.set("views","./views")
app.use(express.json())
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser())
app.use(requestIp.mw());
await dbClient();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname,"public")))
app.use("/", router);
app.use((req,res)=>{
    return res.status(404).render("404")
})
app.listen(PORT,()=>{
    console.log(`Server listening at PORT http://localhost:${PORT}`)
})