import mongoose from "mongoose";
import {MONGO_URL} from "./env.js";
export const dbClient=async()=>{
    try{
        await mongoose.connect(MONGO_URL)
        mongoose.set("debug",true)
    }catch(error){
        console.log(error)
        process.exit();
    }
}
