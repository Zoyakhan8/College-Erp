import { ACCESS_SECRET_KEY, INVITATION_SECRET_KEY, REFRESH_SECRET_KEY } from "../config/env.js";
import { findUser, loadUsers, saveUsers } from "../model/loginModel.js";
import { hashPassword, verifyPassword } from "../utils/hash.js";
import { Sessions } from "../model/sessionSchema.js";
import jwt from "jsonwebtoken"
import { Hods } from "../model/hod/hodSchema.js";
import { Invitations } from "../model/invitationSchema.js";
import { Teachers } from "../model/teacherSchema.js";
import { Departments } from "../model/hod/departmentSchema.js";
import { Students } from "../model/students/studentSchema.js";
import { Halls } from "../model/admin/hallSchema.js";
import { Subjects } from "../model/hod/subjectSchema.js";
import { TimeTables } from "../model/hod/timeTableSchema.js";
import { Courses } from "../model/admin/courseSchema.js";
import { Exams } from "../model/hod/examSchema.js";
import { Attendances } from "../model/faculty/lectureAttendance.js";
import { OTP } from "../model/otpSchema.js";
import { sendOtp } from "../config/sendOtp.js";
import { Users } from "../model/userSchema.js";
export const getForgetPage = async (req, res) => {
    res.render("forgetPassword")
}
export const verifyEmail = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await Users.findOne({ email });

        if (!user) {
            return res.status(200).send(
                "If an account with this email exists, an OTP has been sent."
            );
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedOtp = await hashPassword(otp);
        const expiresAt = new Date(Date.now() + 3 * 60 * 1000);

        await OTP.findOneAndUpdate(
            { email },
            {
                email,
                otp: hashedOtp,
                expiresAt
            },
            {
                upsert: true,
                new: true
            }
        );

        await sendOtp(email, otp);

        return res.status(200).send("OTP has been sent to your email.");

    } catch (error) {
        console.error(error);
        return res.status(500).send("Something went wrong.");
    }
};
export const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body
        const otpDoc = await OTP.findOne({ email });
        if (!otpDoc) {
            return res.status(400).json({
                message: "OTP not found."
            });
        }

        if (otpDoc.expiresAt < new Date()) {
            await OTP.deleteOne({ _id: otpDoc._id });

            return res.status(400).json({
                message: "OTP has expired."
            });
        }
        const isValid = await verifyPassword(otpDoc.otp, otp)
        if (!isValid) {
            return res.status(400).send("Invalid OTP.");
        }
        return res.status(200).send("OTP verified successfully")
    } catch (error) {
        return res.status(500).send("Server Error")
    }
}
export const changePass = async (req, res) => {
    try {
        const { email, password } = req.body
        const hashedPassword = await hashPassword(password)
        const user = await Users.findOneAndUpdate(
            { email },
            {
                $set: {
                    password:hashedPassword
                }
            },
            {
                new: true
            }
        );
        await OTP.deleteOne({ email });
        return res.status(200).send("Password reset successfully.");
    } catch (error) {
        return res.status(500).send("Server Error")
    }
}
export const getLoginPage = async (req, res) => {
    res.render("login", {
        inviteToken: req.params.token || null,
        hodEmail: req.inviteData?.email || null
    })
}
export const userLogin = async (req, res) => {
    const { username, password } = req.body;
    const user = await findUser(username);
    if (!username) {
        return res.status(400).send("Username is required")
    }
    else if (!password) {
        return res.status(400).send("Password is required")
    }
    else if (!user) {
        return res.status(400).send("User not found")
    }
    const verifiedPassword = await verifyPassword(user.password, password)
    if (!verifiedPassword) {
        return res.status(400).send("Invalid password")
    }
    const accessToken = jwt.sign(
        { id: user._id, role: user.role },
        ACCESS_SECRET_KEY,// move to env later
        { expiresIn: "15min" }
    );
    res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        maxAge: 15 * 60 * 1000
    })
    const refreshToken = jwt.sign(
        { id: user._id },
        REFRESH_SECRET_KEY,
        { expiresIn: "1hr" }
    )
    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        maxAge: 1 * 60 * 60 * 1000
    })
    const ipAddress = req.clientIp
    const expiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000)
    await Sessions.create({ user_id: user._id, refreshToken, ipAddress, expiresAt })
    return res.status(200).json({ role: user.role })
}
export const userRegister = async (req, res) => {
    const data = await loadUsers();
    const { email, username, unhashPassword, inviteToken } = req.body;
    let role = 'student';
    const userExists = Object.values(data).find(
        user => user.username === username
    )
    if (userExists) {
        return res.status(400).json({ message: "Username already exists" })
    }
    const emailExists = Object.values(data).find(
        checkEmail => checkEmail.email === email
    )
    if (emailExists) {
        return res.status(400).json({ message: "Email already exists" })
    }
    const password = await hashPassword(unhashPassword)
    if (inviteToken) {
        let invite = await Invitations.findOne({ token: inviteToken })
        if (!invite) {
            return res.status(400).json({
                message: "Invalid invitation"
            });
        }
        if (invite.expiresAt < new Date()) {
            return res.status(400).json({ message: "Invitation expired" })
        }
        if (invite.used === true) {
            return res.status(400).json({ message: "Invitation already in used" })
        }
        const courseId = invite.courseId
        try {
            const decoded =
                jwt.verify(
                    inviteToken,
                    INVITATION_SECRET_KEY
                );
            role = decoded.role
        } catch (error) {
            return res
                .status(400)
                .json({ message: "Invalid Invitation" })

        }
    }
    const user = await saveUsers({ email, username, password, role })
    const user_id = user._id;
    if (role === "hod") {

        await Hods.create({ courseId, user_id })
        await Departments.updateOne(
            { course_id: courseId },
            { hod_id: user._id }
        )
        invite.used = true
        await invite.save()
    }
    if (role === "teacher") {
        const teacher = await Teachers.findOne({
            email: email
        });

        if (!teacher) {
            return res.status(404).json({
                message: "Teacher record not found"
            });
        }

        teacher.user_id = user._id;
        teacher.status = "Active"
        await teacher.save();
        invite.used = true;
        await invite.save();
    }
    return res.status(200).json({ message: "Account created successfully" })
}
export const globalSearch = async (req, res) => {

    const q = req.query.q?.trim();

    if (!q) {
        return res.json([]);
    }

    const searchable = {

        admin: [
            searchTeachers,
            searchStudents,
            searchCourses,
            searchSubjects,
            searchHalls
        ],

        hod: [
            searchTeachers,
            searchStudents,
            searchSubjects,
            searchTimetables,
            searchExams
        ],

        teacher: [
            searchAttendance,
            searchSchedule
        ],
    };

    const handlers = searchable[req.user.role] || [];

    let results = [];

    for (const handler of handlers) {
        const data = await handler(q);
        results.push(...data);
    }

    res.json(results);

};
async function searchTeachers(q) {

    const teachers = await Teachers.find({
        name: {
            $regex: q,
            $options: "i"
        }
    }).limit(5);

    return teachers.map(t => ({
        type: "Teacher",
        title: t.name,
        url: `/hod/teachers/`
    }));

}
async function searchStudents(q) {

    const students = await Students.find({
        stname: {
            $regex: q,
            $options: "i"
        }
    }).limit(5);

    return students.map(s => ({
        type: "Student",
        title: s.stname,
        url: `/hod/student/${s.year}`
    }));

}
async function searchAttendance(q) {

    const attendance = await Attendances.find()
        .populate("subject_id");

    const filtered = attendance.filter(a =>
        a.date.toLocaleDateString().includes(q)
    );

    return filtered.map(s => ({
        type: "Attendance",
        title: s.date.toLocaleDateString(),
        url: `/teacher/attendance`
    }));

}
async function searchSubjects(q) {

    const subjects = await Subjects.find({
        subjectName: {
            $regex: q,
            $options: "i"
        }
    }).limit(5);

    return subjects.map(s => ({
        type: "Subject",
        title: s.subjectName,
        url: `/hod/subject/`
    }));

}
async function searchSchedule(q) {

    const subjects = await Subjects.find({
        subjectName: {
            $regex: q,
            $options: "i"
        }
    }).limit(5);

    return subjects.map(s => ({
        type: "Subject",
        title: s.subjectName,
        url: `/teacher/lecture/`
    }));

}
async function searchCourses(q) {

    const courses = await Courses.find({
        courseName: {
            $regex: q,
            $options: "i"
        }
    }).limit(5);

    return courses.map(c => ({
        type: "Course",
        title: c.courseName,
        url: `/admin/course/`
    }));

}
async function searchHalls(q) {

    const halls = await Halls.find({
        hallName: {
            $regex: q,
            $options: "i"
        }
    }).limit(5);

    return halls.map(h => ({
        type: "Hall",
        title: h.hallName,
        url: `/admin/hall/`
    }));

}
async function searchTimetables(q) {

    const timetables = await TimeTables.find({
        degreeType: {
            $regex: q,
            $options: "i"
        }
    }).limit(5);

    return timetables.map(t => ({
        type: "Timetable",
        title: `${t.degreeType} Semester ${t.semester}`,
        url: `/hod/time-table/`
    }));

}
async function searchExams(q) {

    const exams = await Exams.find({
        examType: {
            $regex: q,
            $options: "i"
        }
    }).limit(5);

    return exams.map(e => ({
        type: "Exam",
        title: `${e.examType} Semester ${e.semester}`,
        url: `/hod/exam/`
    }));

}
