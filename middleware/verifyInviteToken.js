import { INVITATION_SECRET_KEY } from "../config/env.js";
import jwt from "jsonwebtoken";
export const verifyInviteToken =
(req, res, next) => {

    try {

        const { token } = req.params;

        const decoded = jwt.verify(
            token,
            INVITATION_SECRET_KEY
        );

        req.inviteData = decoded;

        next();

    } catch (error) {

        return res
        .status(400)
        .send("Invalid Invitation");

    }

}