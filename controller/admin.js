import { deleteEnrollment, loadEnrollments, totalEnrollmentCount, updateEnrollments } from "../model/enrollmentModel.js";
import { Enrollments } from "../model/students/enrollmentSchema.js";
import { findToppers, loadStudents, loadStudentsByYear, totalStudentsCount, loadStudentsCount, loadStudentsCountByYear, saveStudents } from "../model/students/studentModel.js";
import { Courses } from "../model/admin/courseSchema.js";
import { Students } from "../model/students/studentSchema.js";
import { Activities } from "../model/activitySchema.js";
import { Exams } from "../model/hod/examSchema.js";
import { Invitations } from "../model/invitationSchema.js";
import jwt from "jsonwebtoken";
import { INVITATION_SECRET_KEY } from "../config/env.js";
import { sendMail } from "../config/sendMail.js";
import { Departments } from "../model/hod/departmentSchema.js";
import { Halls } from "../model/admin/hallSchema.js";
import { Slots } from "../model/admin/slotSchema.js";
import { HallBookings } from "../model/hod/hallBookingSchema.js";
import { ExamHallManagements } from "../model/hod/examHallBookingSchema.js";
import { Teachers } from "../model/teacherSchema.js";
import { Hods } from "../model/hod/hodSchema.js";
export const getAdminPage = async (req, res) => {
    try {
        const toppers = await findToppers();
        const genderStats = await totalStudentsCount();
        const genderData = Object.fromEntries(
            genderStats.map(item => [item._id, item.count])
        );

        const male = genderData.Male || 0;
        const female = genderData.Female || 0;
        const dashboardData = {
            gender: { male, female }
        }
        const totalTeacher = await Teachers.countDocuments()
        const totalHod = await Hods.countDocuments()
        const total = totalTeacher + totalHod
        const totalStudents = await Students.countDocuments()
        const totalHall = await Halls.countDocuments()
        const page = parseInt(req.query.page) || 1;
        const limit = 3;
        const totalActivities = await Activities.countDocuments()
        const totalPages = Math.ceil(totalActivities / limit);
        const activities = await Activities.find().sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);
        res.render("admin", {
            total, totalStudents, totalHall,
            toppers, dashboardData, activities, totalPages, page
        })
    } catch (error) {
        console.log(error)
        return res.status(500).send("Server Error");
    }
}
export const getCourse = async (req, res) => {
    const totalCourse = await Courses.countDocuments();
    const page = Number(req.query.page) || 1;
    const limit = 4;
    const skip = (page - 1) * limit;
    const totalPagesCourse = Math.ceil(totalCourse / limit);
    const coursePagination = await Courses.find().skip(skip).limit(limit)
    const courses = await Courses.find();
    const totalActivities = await Activities.countDocuments({
        type: "course",
        to: "admin"
    })
    const totalPages = Math.ceil(totalActivities / limit);
    const activities = await Activities.find({
        type: "course",
        to: "admin"
    }).sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
    const chartData = courses.map(course => {
        let active = 0;
        let pending = 0;
        let deactive = 0;

        course.program.forEach(program => {
            program.degree.forEach(degree => {
                switch (degree.status) {
                    case "Active":
                        active++;
                        break;
                    case "Pending":
                        pending++;
                        break;
                    case "Deactive":
                        deactive++;
                        break;
                }
            });
        });

        return {
            course: course.courseName,
            active,
            pending,
            deactive
        };
    });

    return res.render("courseManagement", { chartData, courses, activities, totalPages, page, coursePagination, currentPage: page, totalPagesCourse, totalCourse })
}
export const generateCourse = async (req, res) => {
    try {
        const { courseName, programLevel, degreeType, duration, totalSeats } = req.body;
        const years = [];
        let semesterNo = 1;
        const totalSeatsEachYear = totalSeats / duration;
        for (let i = 1; i <= duration; i++) {
            years.push({
                year: i,
                availableSeatsinYear: totalSeatsEachYear,
                totalSeatsinYear: totalSeatsEachYear,
                semesters: [
                    {
                        semester: semesterNo++,
                        subjects: []
                    },
                    {
                        semester: semesterNo++,
                        subjects: []
                    }
                ]
            });
        }
        const course = await Courses.findOne({ courseName })
        if (!course) {
            await Courses.create({
                courseName,
                program: [{
                    programLevel,
                    degree: [{
                        degreeType,
                        duration,
                        totalSeats,
                        years
                    }]
                }]
            });
            await Activities.create({
                message: `${courseName} with degree ${degreeType} is  created successfully`,
                type: "course",to:"admin"
            });
        }
        if (course) {
            await Courses.findOneAndUpdate(
                { courseName },
                {
                    $push: {
                        program: {
                            programLevel,
                            degree: [{
                                degreeType,
                                duration,
                                totalSeats,
                                years
                            }]
                        }
                    }
                }
            )
            await Activities.create({
                message: `Course ${courseName} is updated with program ${programLevel} having degree of ${degreeType} successfully`,
                type: "course",to:"admin"
            });
        }
        return res.status(200).json({ message: "Course Created Successfully" })
    } catch (error) {
        return res.status(500).json({ message: "Server Error" })
    }
}
export const updateCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const { courseName, programLevel, degreeType, duration, totalSeats } = req.body;
        const years = [];
        let semesterNo = 1;
        const totalSeatsEachYear = totalSeats / duration;
        for (let i = 1; i <= duration; i++) {
            years.push({
                year: i,
                availableSeatsinYear: totalSeatsEachYear,
                totalSeatsinYear: totalSeatsEachYear,
                semesters: [
                    {
                        semester: semesterNo++,
                        subjects: []
                    },
                    {
                        semester: semesterNo++,
                        subjects: []
                    }
                ]
            });
        }
        await Courses.findByIdAndUpdate(id, {
            courseName, program: [{
                programLevel, degree: [{
                    degreeType,
                    duration,
                    totalSeats,
                    years
                }]
            }]
        })
        await Activities.create({
            message: `${courseName}with degree ${degreeType} is  updated successfully`,
            type: "course",to:"admin"
        });
        return res.status(200).json({ message: "Course updated successfully" })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Server Error" })
    }
}
export const updateCourseStatus = async (req, res) => {
    const { id } = req.params;
    const { courseName, programLevel, degreeType, duration, totalSeats, status } = req.body;
    const years = [];
    let semesterNo = 1;
    const totalSeatsEachYear = totalSeats / duration;
    for (let i = 1; i <= duration; i++) {
        years.push({
            year: i,
            availableSeatsinYear: totalSeatsEachYear,
            totalSeatsinYear: totalSeatsEachYear,
            semesters: [
                {
                    semester: semesterNo++,
                    subjects: []
                },
                {
                    semester: semesterNo++,
                    subjects: []
                }
            ]
        });
    }
    if (status == "Active") {
        const updated = await Courses.findOneAndUpdate(
            { "program.degree._id": id }, {
            $set: {
                "program.$[].degree.$[d].status": "Active"
            }
        }, {
            arrayFilters: [
                { "d._id": id }
            ],
        })
    }
    if (status == "Deactive") {
        const updated = await Courses.findOneAndUpdate(
            { "program.degree._id": id }, {
            $set: {
                "program.$[].degree.$[d].status": "Deactive"
            }
        }, {
            arrayFilters: [
                { "d._id": id }
            ],
        })
    }
    await Activities.create({
        message: `${courseName} with degree ${degreeType} is ${status}d successfully`,
        type: "course",to:"admin"
    });
    return res.status(200).json({ message: "Course updated successfully" })
}
export const getStudentByYear = async (req, res) => {
    try {
        const year = req.params.year
        const stats = await loadStudentsCountByYear(year);

        const genderStats = stats[0].genderStats;
        const courseStats = stats[0].courseStats;

        const genderData = Object.fromEntries(
            genderStats.map(item => [item._id, item.count])
        );
        const male = genderData.Male || 0;
        const female = genderData.Female || 0;
        const dashboardData = {
            gender: { male, female },
            courses: courseStats
        };
        console.log(dashboardData)
        const page = Number(req.query.page) || 1;
        const limit = 5;
        const skip = (page - 1) * limit;
        const totalEnrollments = await loadStudentsCount()
        const totalPages = Math.ceil(totalEnrollments / limit);
        const students = await loadStudentsByYear(year, skip, limit)
        return res.render("studentsByYear", { dashboardData, students, currentPage: page, totalPages, year })
    } catch (error) {
        console.log(error)
    }
}
export const getTeacherDetails = async (req, res) => {
    const departments = await Departments.find();
    const courses = await Courses.find()
    return res.render("teacherDetails", { departments, courses })
}
export const generateHodInvite = async (req, res) => {
    const { email, courseId } = req.body;
    const token = jwt.sign(
        { email, courseId, role: "hod" },
        INVITATION_SECRET_KEY,
        { expiresIn: "24h" }
    );
    const course = await Courses.findById({ _id: courseId })
    const courseName = course.courseName
    const course_id = course._id
    let subject = `Invitation for HOD of ${courseName}`
    const inviteToken = `http://localhost:3000/invite-hod/${token}`;
    await sendMail(email, subject, inviteToken)
    await Invitations.create({
        email,
        courseId,
        token,
        used: false
    });
    await Activities.create({
        message: `Invitation is sent to ${email} for HOD of ${courseName}`,
        type: "teacher",
        course_id
    });
    await Departments.create({ course_id: courseId, courseName })
    res.status(200).json({ message: `Invitation is sent to ${email} for HOD of ${courseName}` });
};
export const getEnrollmentPage = async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = 5;
    const skip = (page - 1) * limit;
    const totalEnrollments = await totalEnrollmentCount()
    const totalPages = Math.ceil(totalEnrollments / limit);
    const enrollments = await loadEnrollments(skip, limit)
    enrollments.forEach(e => {
        e.applicant.courseEnroll.forEach(c => {
            console.log(c.course_id.courseName);
            console.log(c.degreeType);
            console.log(c.year);
        });
    });
    return res.render("enrollments", { enrollments, currentPage: page, totalPages })
}

export const generateRollNo = async ({ student }) => {
    const year = student.year
    const lastStudent = await Students.findOne({
        course: student.course,
        year
    }).sort({ createdAt: -1 });
    let lastSerial = 0;

    if (lastStudent?.strollNo) {
        lastSerial = parseInt(lastStudent.strollNo.slice(-3));
    }
    const newSerial = (lastSerial + 1).toString().padStart(3, "0");
    return student.course + year + newSerial;
    return strollNo;
};
export const updateStatus = async (req, res) => {
    try {
        const { enrollment_id, status, reason } = req.body;

        const enrollment = await Enrollments.findOne({ enrollment_id })
            .populate({
                path: "applicant",
                populate: {
                    path: "courseEnroll.course_id",
                    select: "courseName"
                },
            });

        if (!enrollment) {
            return res.status(404).send("Enrollment not found");
        }

        await updateEnrollments(enrollment_id, status, reason);

        if (status !== "Approved") {
            return res.status(200).send("Status updated successfully");
        }

        const applicant = enrollment.applicant;
        const course = applicant.courseEnroll[0];
        const degreeType = course.degreeType;
        const courseName = course.course_id.courseName;
        const year = course.year;
        const updateSeats = await Courses.updateOne(
            {
                courseName,
                "years.year": year,
                "years.availableSeats": { $gt: 0 }
            },
            {
                $inc: {
                    "years.$.availableSeats": -1
                }
            }
        );
        const student = {
            course: courseName,
            year
        }
        const strollNo = await generateRollNo({
            student
        });
        await Students.create({
            user_id: enrollment.user_id,
            stname: applicant.name,
            stGender: applicant.gender,
            stDob: applicant.dob,
            courseId: course.course_id,
            course: courseName,
            degreeType,
            year: Number(year),
            profile_complete: applicant.profile_complete,
            strollNo
        });
        await deleteEnrollment(enrollment.user_id);
        return res.status(200).send("Student admitted successfully");

    } catch (error) {
        console.log(error);
        return res.status(500).send("Server Error");
    }
};
export const getExam = async (req, res) => {
    const halls = await Halls.find();

    const now = new Date();

    const today = now.toISOString().split("T")[0];

    const currentTime =
        now.getHours().toString().padStart(2, "0") +
        ":" +
        now.getMinutes().toString().padStart(2, "0");

    const hallStatus = await Promise.all(

        halls.map(async hall => {

            const booking = await ExamHallManagements.findOne({
                hall_id: hall._id,
                examDate: {
                    $gte: new Date(today),
                    $lt: new Date(new Date(today).setDate(now.getDate() + 1))
                },
                status: "Reserved"
            });

            let occupied = false;
            let freeAt = "Available";

            if (
                booking &&
                currentTime >= booking.startTime &&
                currentTime < booking.endTime
            ) {
                occupied = true;
                freeAt = booking.endTime;
            }

            return {
                ...hall.toObject(),
                occupied,
                freeAt
            };

        })

    );

    return res.render("adminExam", {
        halls: hallStatus
    });
}
export const downloadTimeTable = async (req, res) => {

    const exams = await Exams.find({
        status: "Published"
    });

    const groupedExams = {};

    exams.forEach(exam => {

        if (!groupedExams[exam.courseName]) {
            groupedExams[exam.courseName] = [];
        }

        groupedExams[exam.courseName].push(exam);

    });

    let html = `
    
    <html>

    <head>

        <title>Time Table</title>

        <style>

            body{
                font-family: Arial;
                padding:20px;
            }

            .container{
                display:flex;
                gap:20px;
                flex-wrap:wrap;
            }

            .course-card{
                width:48%;
                border:1px solid #ccc;
                border-radius:10px;
                padding:15px;
            }

            h2{
                text-align:center;
            }

            table{
                width:100%;
                border-collapse:collapse;
            }

            th,td{
                border:1px solid black;
                padding:8px;
                text-align:center;
                font-size:14px;
            }
                .download-btn{
                    padding:10px 20px;
                    background:#5c2064;
                     color:white;
                   border:none;
                   border-radius:5px;
                   cursor:pointer;
                   margin-bottom:20px;
}
        </style>

    </head>

    <body>

        <h1>Tentative Exam Time Tables</h1>

        <div class="container">
    `;

    for (const courseName in groupedExams) {

        html += `

            <div class="course-card">

                <h2>${courseName}</h2>

                <table>

                    <tr>
                        <th>Program</th>
                        <th>Degree</th>
                        <th>Date</th>
                        <th>Start</th>
                        <th>End</th>
                        <th>Hall</th>
                    </tr>
        `;

        groupedExams[courseName].forEach(exam => {

            html += `
            
                <tr>
                    <td>${exam.programLevel}</td>
                    <td>${exam.degreeType}</td>
                    <td>${new Date(exam.examDate).toLocaleDateString()}</td>
                    <td>${exam.startTime}</td>
                    <td>${exam.endTime}</td>
                    <td>${exam.hall}</td>
                </tr>
            `;
        });

        html += `
                </table>

            </div>
        `;
    }

    html += `
    </div>
    <button onclick="downloadPDF()" class="download-btn">
          Download PDF
    </button>

        <script>
            function downloadPDF(){
                window.print();
            }
        </script>

    </body>

    </html>
    `;

    res.send(html);

};
export const generateHallCode = (hallName) => {
    const match = hallName.match(/\d+/);
    const number = match ? match[0] : "";

    if (hallName.toLowerCase().includes("hall")) {
        return `H${number}`;
    }

    if (hallName.toLowerCase().includes("lab")) {
        return `L${number}`;
    }

    return hallName
        .replace(/\s+/g, "")
        .toUpperCase();
}
export const getHall = async (req, res) => {
    const halls = await Halls.find();
    const today = new Date().toLocaleDateString("en-US", {
        weekday: "long"
    });

    const now = new Date();

    const currentTime =
        now.getHours().toString().padStart(2, "0") +
        ":" +
        now.getMinutes().toString().padStart(2, "0");


    const todayBookings = await HallBookings.find({
        day: today,
        status: "Reserved"
    }).populate("slot_id");

    let currentOccupied = 0;
    let nextFreeTime = null;

    todayBookings.forEach(booking => {
        const slot = booking.slot_id;

        if (currentTime >= slot.startTime && currentTime < slot.endTime) {
            currentOccupied++;

            if (
                !nextFreeTime ||
                slot.endTime < nextFreeTime
            ) {
                nextFreeTime = slot.endTime;
            }
        }
    });
    const totalHalls = halls.length;

    const occupied = currentOccupied;

    const free = totalHalls - occupied;

    const occupiedPercentage =
        totalHalls === 0 ? 0 : Math.round((occupied / totalHalls) * 100);
    return res.render("hallManagement", {
        halls,
        occupied,
        free,
        totalHalls,
        occupiedPercentage,
        nextFreeTime
    })
}
export const createHall = async (req, res) => {
    try {
        const { hallName, type, capacity, status } = req.body;
        const hallCode = generateHallCode(hallName)
        await Halls.create({
            hallName, hallCode, type, capacity, status
        })
        return res.status(200).json({ message: "Hall Created " })
    } catch (error) {
        return res.status(500).json("Server Error")
    }
}
export const deleteHall = async (req, res) => {

    try {
        const { hallId } = req.body;

        await Halls.findByIdAndDelete(hallId);

        return res.status(200).json({ success: true, message: "Hall Deleted " });
    } catch (error) {
        return res.status(500).json("Server Error")
    }
}
export const updateHall = async (req, res) => {

    try {
        const { hallId, hallName, type, capacity, status } = req.body;
        const hallCode = generateHallCode(hallName)
        await Halls.findByIdAndUpdate(
            hallId,
            {
                hallName, hallCode, type, capacity, status
            }
        );

        return res.status(200).json({ success: true, message: "Hall Updated " });
    } catch (error) {
        return res.status(500).json("Server Error")
    }
}

export const getSlot = async (req, res) => {
    const slots = await Slots.find()
    const lastSlot = await Slots.findOne().sort({ createdAt: -1 });

    let nextNumber = 1;

    if (lastSlot) {
        const match = lastSlot.slotName.match(/\d+/);

        if (match) {
            nextNumber = Number(match[0]) + 1;
        }
    }

    const slotName = `Slot ${nextNumber}`;
    return res.render("slotManagement", { slots, slotName })
}
export const createSlot = async (req, res) => {
    try {
        const { slotName, startTime, endTime, status } = req.body;
        await Slots.create({
            slotName, startTime, endTime, status
        })
        return res.status(200).json({ message: "Slot Created " })
    } catch (error) {
        return res.status(500).json({ message: "Server Error " })
    }
}
export const deleteSlot = async (req, res) => {

    try {
        const { slotId } = req.body;

        await Slots.findByIdAndDelete(slotId);

        return res.status(200).json({ success: true, message: "Slot deleted successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Server Error" })
    }
}
export const updateSlot = async (req, res) => {
    try {
        const { slotId, slotName, startTime, endTime, status } = req.body;
        await Slots.findByIdAndUpdate(
            slotId,
            {
                slotName, startTime, endTime, status
            }
        );

        return res.status(200).json({ success: true, message: "Slot updated successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Server Error" });
    }
}