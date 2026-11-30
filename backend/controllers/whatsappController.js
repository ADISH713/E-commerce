import {
    handleAssistantMessage
} from "../services/assistantService.js";

import {
    sendWhatsAppMessage
} from "../services/whatsappService.js";

const processedMessages = new Set();
const processingMessages = new Set();

const rememberMessage = (messageId) => {
    processedMessages.add(messageId);

    const timer = setTimeout(() => {
        processedMessages.delete(messageId);
    }, 24 * 60 * 60 * 1000);

    timer.unref();
};

export const verifyWebhook = (req, res) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;

    if (
        verifyToken &&
        mode === "subscribe" &&
        token === verifyToken &&
        typeof challenge === "string"
    ) {
        return res.status(200).send(challenge);
    }

    return res.sendStatus(403);
};


export const receiveMessage = async (req, res, next) => {
    try {
        if (process.env.WHATSAPP_ENABLED !== "true") {
            return res.sendStatus(200);
        }

        for (const entry of req.body?.entry || []) {
            for (const change of entry.changes || []) {

                if (
                    change.value?.metadata?.phone_number_id !==
                    process.env.WHATSAPP_PHONE_NUMBER_ID
                ) {
                    continue;
                }

                const messages = change.value?.messages || [];

                for (const message of messages) {
                    const sender = message.from;

                    if (
                        !process.env.ADMIN_WHATSAPP_NUMBER ||
                        sender !== process.env.ADMIN_WHATSAPP_NUMBER
                    ) {
                        continue;
                    }

                    if (message.type !== "text") {
                        continue;
                    }

                    const text = message.text?.body;

                    if (typeof text !== "string" || !text.trim()) {
                        continue;
                    }

                    const messageId = message.id;

                    if (
                        !messageId ||
                        processedMessages.has(messageId) ||
                        processingMessages.has(messageId)
                    ) {
                        continue;
                    }

                    processingMessages.add(messageId);

                    try {
                        const reply = await handleAssistantMessage(text);

                        await sendWhatsAppMessage(sender, reply);

                        rememberMessage(messageId);

                    } finally {
                        processingMessages.delete(messageId);
                    }
                }
            }
        }

        return res.sendStatus(200);

    } catch (error) {
        next(error);
    }
};