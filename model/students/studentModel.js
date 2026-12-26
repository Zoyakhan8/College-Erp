import { Students } from "./studentSchema.js";
export const loadStudents = async () => {
    return await Students.find();
}
export const saveStudents = async (student) => {
    return await Students.create(student);
}
export const findStudent = async (strollNo) => {
    return await Students.findOne({ strollNo });
}
export const updateStudentMarks = async ({ studentId, marks, grades }) => {
    return await Students.updateOne(
        { user_id: new ObjectId(studentId) },
        { $set: { marks, grades } }
    );
};
export const findStudentProfile = async (user_id) => {
    return await Students.findOne({ user_id });
}
export const findToppers = async () => {
    return await Students.find().sort({ percentage: -1 }).limit(5);
}
export const loadStudentsByYear=async(year,skip,limit)=>{
    return await Students.find({year}).skip(skip)
    .limit(limit);
}
export const totalStudentsCount=async()=>{
    return await Students.aggregate([
    {
        $group: {
            _id: "$stGender",
            count: { $sum: 1 }
        }
    }
]);
}
export const loadStudentsCount=async(year)=>{
    return await Students.find(year).countDocuments();
}
export const loadStudentsByYearByCourse=async(year,course,skip,limit)=>{
    return await Students.find({year,course}).skip(skip)
    .limit(limit);
}
export const loadStudentsCountByYear = async (year) => {
    return await Students.aggregate([
        {$match: { year: year }},
        {$facet: {
                genderStats: [{
                        $group: {
                            _id: "$stGender",
                            count: { $sum: 1 }
                        }}],
                courseStats: [{
                        $group: {
                            _id: "$course",
                            count: { $sum: 1 }
                        }}]
            }
        }
    ]);
};
export const loadStudentsCountByYearCourse = async ({year,course}) => {
    return await Students.aggregate([
        {$match: {course,year}},
        {$facet: {
                genderStats: [{
                        $group: {
                            _id: "$stGender",
                            count: { $sum: 1 }
                        }}],
                courseStats: [{
                        $group: {
                            _id: "$course",
                            count: { $sum: 1 }
                        }}]
            }
        }
    ]);
};