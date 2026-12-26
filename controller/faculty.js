import { Activities } from "../model/activitySchema.js";
import { Courses } from "../model/admin/courseSchema.js";
import { Departments } from "../model/hod/departmentSchema.js";
import { FacultyAttendances } from "../model/faculty/facultyAttendance.js";
import { Attendances } from "../model/faculty/lectureAttendance.js";
import { LectureRequests } from "../model/faculty/lectureRequest.js";
import { LectureSessions } from "../model/faculty/lectureSession.js";
import { Students } from "../model/students/studentSchema.js";
import { Teachers } from "../model/teacherSchema.js";
import { TimeTables } from "../model/hod/timeTableSchema.js";
import { Exams } from "../model/hod/examSchema.js";
export const getGrading = async (req, res) => {
    const user_id = req.user.id
    const faculty = await Teachers.findOne({ user_id })
    const faculty_id = faculty._id;
    const departmentId = faculty.departmentId
    const department = await Departments.findOne({ _id: departmentId })
    const course_id = department.course_id
    const marks = await Exams.find({ course_id, status: "Completed" }).populate("exams.subject_id", "subjectName")
    const subjectIds = faculty.subjects.map(s => s.subjectId);
    const stats = await Exams.aggregate([
        {
            $match: {
                course_id
            }
        },
        {
            $unwind: "$exams"
        },
        {
            $match: {
                "exams.subject_id": { $in: subjectIds }
            }
        },
        {
            $group: {
                _id: "$status",
                count: { $sum: 1 }
            }
        }
    ]);
    const counts = {
        total: 0,
        Upcoming: 0,
        Completed: 0,
        Result: 0
    };

    stats.forEach(item => {
        counts[item._id] = item.count;
        counts.total += item.count;
    });
    const page = parseInt(req.query.page) || 1;
    const limit = 3;
    const totalActivities = await Activities.countDocuments({
        course_id,
        type: "hodExam",
        to: "hod"
    })
    const totalPages = Math.ceil(totalActivities / limit);
    const activities = await Activities.find({
        course_id,
        type: "hodExam",
        to: "hod"
    }).sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
    res.render("grading", { marks, activities, page, totalPages, counts })
}
export const getTeacherDashboard = async (req, res) => {
    const user_id = req.user.id
    const faculty = await Teachers.findOne({ user_id })
    const faculty_id = faculty._id;
    const departmentId = faculty.departmentId
    const department = await Departments.findOne({ _id: departmentId })
    const course_id = department.course_id
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const totalActivities = await Activities.countDocuments({
        course_id,
        $or: [
            { type: "facultySchedule" },
            { type: "requestLecture" }
        ],
        $or: [
            { to: "faculty" },
            { to: "both" }
        ]
    })
    const totalPages = Math.ceil(totalActivities / limit);
    const activities = await Activities.find({
        course_id,
        $or: [
            { type: "facultySchedule" },
            { type: "requestLecture" }
        ],
        $or: [
            { to: "faculty" },
            { to: "both" }
        ]
    }).sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
    const assignSubject = faculty.subjects.length
    const subjectIds = faculty.subjects.map(s => s.subjectId);
    const count = await Exams.countDocuments({
        status: "Completed",
        "exams.subject_id": { $in: subjectIds }
    });
    const totalStudents = await Students.countDocuments({ courseId: course_id })
    const total = await FacultyAttendances.countDocuments({
        faculty_id
    });

    const present = await FacultyAttendances.countDocuments({
        faculty_id,
        status: "Present"
    });

    const absent = await FacultyAttendances.countDocuments({
        faculty_id,
        status: "Absent"
    });

    const presentPercentage = total ? Math.round((present / total) * 100) : 0;
    const absentPercentage = total ? Math.round((absent / total) * 100) : 0;

    res.render("facultyDashboard", {
        activities, totalStudents, assignSubject, count, totalPages, page,
        presentPercentage, absentPercentage, total, present, absent
    })
}
export const getScheduleFaculty = async (req, res) => {
    const user_id = req.user.id
    const faculty = await Teachers.findOne({ user_id })
    const faculty_id = faculty._id;
    const departmentId = faculty.departmentId
    const department = await Departments.findOne({ _id: departmentId })
    const course_id = department.course_id
    const today = new Date().toLocaleDateString("en-US", {
        weekday: "long"
    });
    const t = "Monday"
    const date = new Date().getDate()
    const month = new Date().toLocaleDateString("en-US", { month: "long" })
    const lectureSchedule = await TimeTables.findOne({
        course_id,
        "lectures.day": t,
        "lectures.faculty_id": faculty_id
    })
        .populate("lectures.subject_id")
        .populate("lectures.slot_id")
        .populate("lectures.hall_id")
    const lectures = lectureSchedule.lectures.filter(
        lecture =>
            lecture.day === t &&
            String(lecture.faculty_id) === String(faculty_id)
    );
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const completedLectures = await LectureSessions.countDocuments({
        faculty_id,
        date: {
            $gte: start,
            $lte: end
        },
        status: "Completed"
    });
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const cancelLeaves = await LectureSessions.countDocuments({
        faculty_id,
        status: "Cancelled",
        startedAt: {
            $gte: startOfMonth,
            $lt: endOfMonth
        }
    });
    const postPoneLeaves = await LectureSessions.countDocuments({
        faculty_id,
        status: "Postponed",
        startedAt: {
            $gte: startOfMonth,
            $lt: endOfMonth
        }
    });
    const leaveBal = 10 - cancelLeaves - postPoneLeaves
    const todayLec = lectures.length;
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const lectureData = [];

    for (const lecture of lectures) {

        const session = await LectureSessions.findOne({
            lecture_id: lecture._id,
            date: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        });
        lectureData.push({
            ...lecture.toObject(),

            sessionStatus: session
                ? session.status
                : "Scheduled",

            sessionId: session?._id
        });

    }
    const course = await Courses.findById({ _id: course_id })
    const total = await FacultyAttendances.countDocuments({
        faculty_id
    });
    const exists = await Activities.findOne({
        type: "facultySchedule",
        course_id,
        message: `${todayLec} Lecture is Scheduled`
    });

    if (!exists) {
        await Activities.create({
            message: `${todayLec} Lecture is Scheduled`,
            type: "facultySchedule",
            to: "faculty",
            course_id
        });
    }
    const present = await FacultyAttendances.countDocuments({
        faculty_id,
        status: "Present"
    });
    const attendancePercentage =
        total === 0
            ? 0
            : ((present / (total)) * 100).toFixed(2);
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const totalActivities = await Activities.countDocuments({
        course_id,
        $or: [
            { type: "facultySchedule" },
            { type: "requestLecture" }
        ],
        $or: [
            { to: "faculty" },
            { to: "both" }
        ]
    })
    const totalPages = Math.ceil(totalActivities / limit);
    const activities = await Activities.find({
        course_id,
        $or: [
            { type: "facultySchedule" },
            { type: "requestLecture" }
        ],
        $or: [
            { to: "faculty" },
            { to: "both" }
        ]
    }).sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
    res.render("scheduleFaculty", {
        leaveBal, activities, totalPages, page
        , attendancePercentage, course, todayLec, lectures: lectureData, today, date, month, completedLectures
    })
}
export const startLecture = async (req, res) => {
    try {
        const { lectureId } = req.body
        const timetable = await TimeTables.findOne({
            "lectures._id": lectureId
        });
        const lecture = timetable.lectures.id(lectureId);

        if (!lecture) {
            return res.status(404).json({
                message: "Lecture not found"
            });
        }
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        let session = await LectureSessions.findOne({
            lecture_id: lecture._id,
            date: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        });

        if (session) {
            return res.status(200).json({
                message: "Lecture already started",
                status: session.status,
                lectureSessionId: session._id
            });
        }

        session = await LectureSessions.create({
            lecture_id: lecture._id,
            timetable_id: timetable._id,
            faculty_id: lecture.faculty_id,
            subject_id: lecture.subject_id,
            hall_id: lecture.hall_id,
            slot_id: lecture.slot_id,
            date: new Date(),
            status: "Ongoing",
            startedAt: new Date()
        });
        const user_id = req.user.id
        const faculty = await Teachers.findOne({ user_id })
        const faculty_id = faculty._id;
        await FacultyAttendances.create({
            faculty_id: faculty_id,
            lectureSession_id: session._id,
            date: new Date(),
            status: "Present",
            checkIn: new Date()
        })
        return res.status(200).json({
            message: "Lecture start successfully",
            status: "Ongoing",
            lectureSessionId: session._id
        });
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "Server Error"
        });
    }
}
export const endLecture = async (req, res) => {
    try {
        const { sessionId } = req.body;
        const user_id = req.user.id;
        const faculty = await Teachers.findOne({ user_id })
        const faculty_id = faculty._id;
        const departmentId = faculty.departmentId
        const department = await Departments.findOne({ _id: departmentId })
        const course_id = department.course_id
        const lectureSession = await LectureSessions.findById({ _id: sessionId })
        if (!lectureSession) {
            return res.status(404).json({
                message: "Lecture not found"
            });
        }
        const session = await LectureSessions.findByIdAndUpdate({ _id: sessionId },
            {
                status: "Completed",
                endedAt: new Date()
            })
        await FacultyAttendances.findOneAndUpdate(
            { lectureSession_id: sessionId },
            {
                $set: {
                    checkOut: new Date()
                }
            }
        );
        await Activities.create({
            message: "Lecture Completed Successfully",
            type: "facultySchedule",
            to: "faculty",
            course_id
        })
        return res.status(200).json({
            message: "Lecture Completed Successfully",
            status: "Completed"
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "Server Error"
        });
    }
}
export const getAttendance = async (req, res) => {
    const { sessionId } = req.params;
    const user_id = req.user.id
    const faculty = await Teachers.findOne({ user_id })
    const faculty_id = faculty._id;
    const departmentId = faculty.departmentId
    const department = await Departments.findOne({ _id: departmentId })
    const course_id = department.course_id
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    const completedLectures = await LectureSessions.countDocuments({
        faculty_id,
        date: {
            $gte: start,
            $lte: end
        },
        status: "Completed"
    });
    const t = "Monday"
    const month = new Date().toLocaleDateString("en-US", { month: "long" })
    const lectureSchedule = await TimeTables.findOne({
        course_id,
        "lectures.day": t,
        "lectures.faculty_id": faculty_id
    })
    const lectures = lectureSchedule.lectures.filter(
        lecture =>
            lecture.day === t &&
            String(lecture.faculty_id) === String(faculty_id)
    );
    const todayLec = lectures.length;
    const total = await FacultyAttendances.countDocuments({
        faculty_id
    });

    const present = await FacultyAttendances.countDocuments({
        faculty_id,
        status: "Present"
    });
    const attendancePercentage =
        (total) === 0
            ? 0
            : ((present / (total)) * 100).toFixed(2);
    // Attendance history
    const page = parseInt(req.query.page) || 1;
    const limit = 4;
    const totalActivities = await Activities.countDocuments({
        course_id,
        type: "facultyAttendance",
        to: "faculty",
    })
    const totalPages = Math.ceil(totalActivities / limit);
    const activities = await Activities.find({
        course_id,
        type: "facultyAttendance",
        to: "faculty",
    }).sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
    const skip = (page - 1) * limit;
    const totalAttendance = await Attendances.countDocuments()
    const totalPagesAtt = Math.ceil(totalAttendance / limit);
    const attendance = await Attendances.find()
        .populate("subject_id")
        .populate("attendance.student_id", "stname strollNo")
        .populate("lectureSession_id")
        .skip(skip)
        .limit(limit);
    let dates
    attendance.forEach((d) => {
        dates = d.date.toLocaleDateString()
    })
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const cancelLeaves = await LectureSessions.countDocuments({
        faculty_id,
        status: "Cancelled",
        startedAt: {
            $gte: startOfMonth,
            $lt: endOfMonth
        }
    });
    const postPoneLeaves = await LectureSessions.countDocuments({
        faculty_id,
        status: "Postponed",
        startedAt: {
            $gte: startOfMonth,
            $lt: endOfMonth
        }
    });
    const leaveBal = 10 - cancelLeaves - postPoneLeaves
    // If user opened /teacher/attendance
    if (!sessionId) {
        return res.render("studentAttendance", {
            activities, currentPage: page, totalPages, leaveBal, totalPagesAtt,
            attendancePercentage, completedLectures, todayLec,
            attendance,
            session: null,
            students: [],
            totalStudents: 0,
            dates,
            sessionId: null
        });
    }

    // User opened /teacher/attendance/:sessionId
    const session = await LectureSessions.findById(sessionId)
        .populate("subject_id")
        .populate("hall_id")
        .populate("slot_id");

    if (!session) {
        return res.status(404).send("Lecture Session not found");
    }

    const students = await Students.find({
        courseId: session.subject_id.courseId,
        degreeType: session.subject_id.degreeType,
        year: session.subject_id.year
    }).sort({ rollNumber: 1 });

    const totalStudents = students.length;

    const date = session.date.toLocaleDateString();
    return res.render("studentAttendance", {
        currentPage: page, totalPages, totalPagesAtt, leaveBal,
        attendancePercentage, completedLectures, todayLec,
        activities,
        attendance,
        session,
        students,
        totalStudents,
        date,
        dates,
        sessionId
    });
};
export const submitAttendance = async (req, res) => {
    try {
        const { sessionId, attendance } = req.body;
        const session = await LectureSessions.findById(sessionId)
        if (!session) {
            return res.status(404).json({
                success: false,
                message: "Lecture Session not Found"
            })
        }
        const lecture = await LectureSessions.findById(sessionId).populate("subject_id")
        const totalStudents = attendance.length;
        const totalPresent = attendance.filter(
            student => student.status === "Present"
        ).length;
        const totalAbsent = attendance.filter(
            student => student.status === "Absent"
        ).length;
        const newAttendance = await Attendances.create({
            lectureSession_id: sessionId,
            faculty_id: lecture.faculty_id,
            subject_id: lecture.subject_id,
            course_id: lecture.subject_id.courseId,
            date: lecture.date,
            attendance,
            totalStudents,
            totalPresent,
            totalAbsent,
            submitted: true
        })
        await Activities.create({
            message: `${lecture.subject_id.subjectName} Attendance created successfully`,
            type: "facultyAttendance",
            to: "faculty",
            course_id: lecture.subject_id.courseId
        })
        return res.status(200).json({
            success: true,
            attendanceId: newAttendance._id,
            sessionId,
            message: "Attendance Submitted Successfully !"
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "Something went wrong,please try later"
        })
    }
}
export const editAttendance = async (req, res) => {
    try {
        const { attendanceId } = req.params
        const { sessionId, attendance } = req.body
        console.log("attendanceId:", attendanceId, "req:", req.body);
        console.log("URL:", `/teacher/attendance-view/${attendanceId}`);
        const session = await LectureSessions.findById(sessionId)
        console.log(session)
        if (!session) {
            return res.status(404).json({
                success: false,
                message: "Lecture Session not Found"
            })
        }
        const totalPresent = attendance.filter(a => a.status === "Present").length;
        const totalAbsent = attendance.length - totalPresent;

        await Attendances.findByIdAndUpdate(
            attendanceId,
            {
                attendance,
                totalPresent,
                totalAbsent
            }
        );
        return res.status(200).json({
            message: "Attendance updated successfully"
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "Something went wrong"
        })
    }
}
export const viewAttendance = async (req, res) => {

    try {
        const { attendanceId } = req.params;
        if (!attendanceId) {
            return res.status(404).json({ message: "Attendance not found" })
        }
        const attendance = await Attendances.findById(attendanceId)
            .populate("attendance.student_id", "stname strollNo")
            .populate({
                path: "lectureSession_id",
                populate: [
                    { path: "subject_id" },
                    { path: "hall_id" },
                    { path: "slot_id" }
                ]
            });
        return res.status(200).json({
            attendance: attendance,
            date: attendance.date.toLocaleDateString()
        });
    } catch (error) {
        console.log(error)
        return res.json({ message: "Server Error" })
    }

}
export const requestLecture = async (req, res) => {

    try {

        const {
            lecture_id,
            requestedDate,
            reason,
            requestType
        } = req.body;
        const user_id = req.user.id
        const teacher = await Teachers.findOne({ user_id })
        const faculty_id = teacher._id;
        const departmentId = faculty.departmentId
        const department = await Departments.findOne({ _id: departmentId })
        const course_id = department.course_id
        const faculty = await Teachers.findOne({
            user_id: req.user.id
        });

        if (!faculty) {
            return res.status(404).json({
                message: "Faculty not found"
            });
        }

        // Prevent duplicate pending request
        const existing = await LectureRequests.findOne({
            lecture_id,
            status: "Pending"
        });

        if (existing) {
            return res.status(400).json({
                message: "Request already submitted."
            });
        }
        await LectureRequests.create({

            lecture_id,
            faculty_id: faculty._id,
            requestType,
            requestedDate,
            reason

        });
        await Activities.create({
            message: `${requestType} request submitted successfully.`,
            type: "requestLecture",
            to: "both",
            course_id
        })
        return res.status(201).json({
            message: `${requestType} request submitted successfully.`
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Server Error"
        });

    }

};
export const requestCancelLecture = async (req, res) => {
    try {

        const {
            lecture_id,
            reason
        } = req.body;
        const user_id = req.user.id
        const teacher = await Teachers.findOne({ user_id })
        const faculty_id = teacher._id;
        const departmentId = teacher.departmentId
        const department = await Departments.findOne({ _id: departmentId })
        const course_id = department.course_id
        const faculty = await Teachers.findOne({ user_id });

        if (!faculty) {
            return res.status(404).json({
                message: "Faculty not found"
            });
        }


        const existing = await LectureRequests.findOne({
            lecture_id,
            requestType: "Cancel",
            status: "Pending"
        });

        if (existing) {
            return res.status(400).json({
                message: "Cancellation request already submitted."
            });
        }
        await LectureRequests.create({
            lecture_id,
            faculty_id: faculty._id,
            requestType: "Cancel",
            requestedDate: undefined,
            reason,
            status: "Pending"
        });
        await Activities.create({
            message: `${requestType} request submitted successfully.`,
            type: "requestLecture",
            to: "both",
            course_id
        })
        return res.status(201).json({
            message: "Cancellation request submitted successfully."
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Server Error"
        });
    }
};
export const getTeacherAccount = async (req, res) => {
    console.log(req.user.role)
    res.render("facultyAccount", { role: req.user.role })
}
export const teacherFillDetails = async (req, res) => {
    try {
        const {
            firstname, middlename, lastname, gender, dob, phoneNumber,
            highestQualification, degreeName, specialization, passingYear, score,
            experience
        } = req.body;
        const user_id = req.user.id;
        const teacher = await Teachers.findOne({ user_id })
        if (!teacher) {
            return res.status(404).json({
                message: "Teacher not found"
            });
        }

        if (teacher.profile_complete) {
            return res.status(200).json({
                profile_complete: true,
                message: "Profile already completed"
            });
        }
        const name = `${firstname} ${middlename} ${lastname}`;
        const profile_complete = true;
        const teacher_id = await Teachers.findOne({ user_id })

        await Teachers.updateOne(
            { _id: teacher_id },
            {
                $set: {
                    name, gender, dob, phoneNumber,
                    highestQualification, degreeName, specialization, passingYear, score,
                    experience, profile_complete
                }
            }
        )
        return res.status(200).json({ profile_complete: profile_complete, message: "Teacher Account created successfully" })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: 'Server Error' })
    }

}