import { z } from "zod";
export const UserSchema = z.object({
    email: z.string().email(),
    username: z.string()
        .min(3, "Username is too short")
        .max(20, "Username is too long")
        .regex(/^[a-zA-Z0-9]+$/, "Invalid Username,Only letters and numbers allowed"),
    unhashPassword: z.string()
        .min(6, "Password too short")
        .regex(/[A-Z]/, "Password must contain uppercase")
        .regex(/[a-z]/, "Password must contain lowercase")
        .regex(/[0-9]/, "Password must contain number"),
    inviteToken: z.string().optional()
})
const today = new Date();
const minDate = new Date(
    today.getFullYear() - 20,
    today.getMonth(),
    today.getDate()
);
export const DetailsSchema = z.object({
    firstname: z.string().min(2, "First name is too short"),
    middlename: z.string().min(2, "Middle name is too short"),
    lastname: z.string().min(2, "Last name is too short"),
    gender: z.enum(["Male", "Female"]),
    dob: z.coerce.date().max(minDate, "Teacher must be at least 20 years old"),
    phoneNumber: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit phone number"),
    highestQualification: z.enum(['Bachelors', 'Masters', 'MPhil', 'PhD']),
    degreeName: z.string().min(2, "Too Short degree"),
    specialization: z.string().min(2, "Too Short specialization"),
    passingYear: z.coerce.number().int().min(1950).max(new Date().getFullYear(), "Future year can't be added"),
    score: z.coerce.number().min(0).max(100),
    experience: z.coerce.number().min(0).max(40)
})
export const AddFacultySchema = z.object({
    name: z.string().min(2, "Name is too short"),
    gender: z.enum(["Male", "Female"]),
    email: z.string().email(),
    roleAssign: z.enum(['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer', 'Lab Assistant', 'Non Teaching Staff']),
    qualification: z.string()
})
export const createSubjectSchema = z.object({
    subjectId: z.string().min(1, "Please select a subject")
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid Subject ID").optional(),
    programLevel: z.string().min(1, "Please select a program"),
    degreeType: z.string().min(1, "Please select a degree"),
    year: z.string().min(1, "Please select a year"),
    semester: z.string().min(1, "Please select a semester"),
    subject: z.string().min(2, "Please write Subject Name"),
    credit: z.coerce.number()
})
export const assignLectureSchema = z.object({
    faculty: z.string().min(1, "Please select a faculty"),
    semester: z.string().min(1, "Please select a semester"),
    assignSubject: z.string().min(1, "Please select a subject")
})
export const fetchExamSchema = z.object({
    programLevel: z.string().min(1),
    degreeType: z.string().min(1),
    year: z.coerce.number().int().min(1),
    semester: z.coerce.number().int().min(1),
    examType: z.enum([
        "Practical",
        "End Semester",
        "Mid Semester",
        "Internal"
    ])
});
const lectureSchema = z.object({
    day: z.enum([
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
    ]),

    subject_id: z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid Subject ID"),

    slot_id: z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid Slot ID"),

    hall_id: z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid Hall ID"),

    faculty_id: z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid Faculty ID"),
    lectureType: z.enum(["Practical", "Theory"])
});
export const saveTimeTableSchema = z.object({
    timetableId: z.string().min(1, "Please select a timeTable")
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid Subject ID").optional(),
    programLevel: z.string().min(1),
    degreeType: z.string().min(1),
    year: z.coerce.number().int().min(1),
    semester: z.coerce.number().int().min(1),
    lectures: lectureSchema
});
const examSchema = z.object({
    examDate: z.coerce.date().refine((date) => {
        const tomorrow = new Date();
        tomorrow.setHours(0, 0, 0, 0);
        tomorrow.setDate(tomorrow.getDate() + 1);

        return date >= tomorrow;
    }, {
        message: "Exam date must be after today."
    }),

    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    hall_id: z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid Hall ID"),

    subject_id: z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid Subject ID"),
});
export const saveExamTimeTableSchema = z.object({
    examId: z.string().min(1, "Please select a examId")
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid Exam ID").nullable().optional(),
    programLevel: z.string().min(1),
    degreeType: z.string().min(1),
    year: z.coerce.number().int().min(1),
    semester: z.coerce.number().int().min(1),
    examType: z.enum(['Internal', 'Practical', 'Mid Semester', 'End Semester']),
    exams: z.array(examSchema)
});
export const verifyEmailSchema = z.object({
    email: z.string().email("Invalid email address")
})
export const verifyOtpSchema = z.object({
    email: z.email("Invalid email address"),
    otp: z.string().regex(/^\d{6}$/, "OTP must be exactly 6 digits")
});
export const changePasswordSchema = z.object({
    email: z.string().email(),
    password: z.string()
        .min(6, "Password too short")
        .regex(/[A-Z]/, "Password must contain uppercase")
        .regex(/[a-z]/, "Password must contain lowercase")
        .regex(/[0-9]/, "Password must contain number")
})
export const hallSchema=z.object({
    hallId: z.string().min(1, "Please select a hallId")
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid hall ID").nullable().optional(),
    hallName:z.string("Hall name is required"),
    type:z.enum(["Classroom","Computer Lab","Science Lab","Seminar Hall","Auditorium"]),
    capacity:z.coerce.number(),
    status:z.enum(['Active','InActive','Maintenance'])
})
export const slotSchema=z.object({
    slotName:z.string("Slot name is required"),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    status:z.enum(['Active','InActive']),
    slotId: z.string().min(1, "Please select a slotId")
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid Slot ID").nullable().optional(),
})
export const courseSchema=z.object({
    courseName:z.string("Course name is required"),
    programLevel:z.enum(['UG','PG','PhD','Diploma'],'Please select a program'),
    degreeType:z.string("Degree name is required"),
    duration:z.enum(['1','2','3','4','5'],"Please select year"),
    totalSeats:z.coerce.number('Total Seats is required').min(1,"Total Seats is required")
})