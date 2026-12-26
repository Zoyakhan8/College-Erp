import jwt from "jsonwebtoken";
import { ACCESS_SECRET_KEY } from "../config/env.js";
import { Users } from "../model/userSchema.js";
import { Hods } from "../model/hod/hodSchema.js";
export const verifyToken = async(req, res, next) => {
    const token = req.cookies.accessToken
    if (!token) {
        return res.status(401).render("401");
    }
    try {
        const decoded = jwt.verify(token, ACCESS_SECRET_KEY);
        req.user = decoded; // { id, role }
        const user = await Users.findById(decoded.id).select("username role");
        const navbarUser = {
            name: user.username,
            role: user.role
        };
        if (user.role === "hod") {
            const hod = await Hods.findOne({ user_id: user._id })
                .populate("courseId", "courseName");

            navbarUser.department = hod?.courseId?.courseName;
        }
        res.locals.user = navbarUser;
        next();
    } catch (err) {
        return res.status(401).json({ message: "invalid access" })
    }
};
export const isAdmin = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({ message: "access denied" });
    }
    next();
};
export const isHod = (req, res, next) => {
    if (req.user.role !== "hod") {
        return res.status(403).json({ message: "access denied" });
    }
    next();
};
export const isTeacher = (req, res, next) => {
    if (req.user.role !== "teacher") {
        return res.status(403).json({ message: "access denied" });
    }
    next();
};
export const isStudent = (req, res, next) => {
    if (req.user.role !== "student") {
        return res.status(403).json({ message: "access denied" });
    }
    next();
};