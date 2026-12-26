import { Sessions } from "../model/sessionSchema.js"
export const logout = async (req, res) => {
    const refreshToken = req.cookies.refreshToken
    console.log(refreshToken)
    if (refreshToken) {
        await Sessions.deleteOne({refreshToken})
    }
    res.clearCookie("refreshToken")
    return res.status(200).send("User Logged Out")
}
