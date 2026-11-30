import twilio from "twilio";
import { handleAssistantMessage } from "../services/assistantService.js";

export const receiveTwilioMessage = async (req, res, next) => {
    try {
        const sender = req.body.From;
        const message = req.body.Body;

        console.log("Twilio controller reached");

        console.log(
        "Admin authorized:",
        sender === `whatsapp:+${process.env.ADMIN_WHATSAPP_NUMBER}`
    );

        const response = new twilio.twiml.MessagingResponse();

        if (sender !== `whatsapp:+${process.env.ADMIN_WHATSAPP_NUMBER}`) {
            return res.type("text/xml").send(response.toString());
        }

        console.log("Incoming message:", message);

        console.log("Calling assistant service...");

        const reply = await handleAssistantMessage(message);

        console.log("Assistant reply:", reply);

       response.message(reply);

        const xml = response.toString();

        console.log("TwiML response:", xml);

        return res.status(200).type("text/xml").send(xml);

    } catch (error) {
        console.error("Twilio controller error:", error.message);
        next(error);
    }
};