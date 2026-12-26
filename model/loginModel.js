import {  Users } from "./userSchema.js";
export const loadUsers=async()=>{
    return await Users.find();
}
export const saveUsers=async(user)=>{
    return await Users.create(user);
}
export const findUser=async(username)=>{
    return await Users.findOne({username});
}