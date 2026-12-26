import nodemailer from "nodemailer";
import { MAIL_PASS, MAIL_USER } from "./env.js";

export const sendMail = async (to, subject, inviteToken) => {

    try {

        const transporter = nodemailer.createTransport({
           service:"gmail",
            auth: {
                user: MAIL_USER,
                pass: MAIL_PASS
            }
        });

        const info = await transporter.sendMail({
            from: `College ERP ${MAIL_USER}`,
            to,
            subject,
            html: `
                <h2>Invitation</h2>
                <a href="${inviteToken}">Accept Invitation</a>
            `
        });

        console.log("Message sent:", info);

        console.log(
            "Preview URL:",
            nodemailer.getTestMessageUrl(info)
        );

    } catch (error) {

        console.log(error);

    }

};