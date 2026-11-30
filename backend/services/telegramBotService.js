import {
    getTelegramUpdates,
    sendTelegramMessage
} from "./telegramService.js";

import { handleAssistantMessage } from "./assistantService.js";

export const startTelegramBot = async () => {
    const adminId = process.env.TELEGRAM_ADMIN_ID;

    if (!adminId || !process.env.TELEGRAM_BOT_TOKEN) {
        console.error("Telegram configuration missing");
        return;
    }

    let offset = 0;

    console.log("Telegram bot started");

    while (true) {
        try {
            const updates = await getTelegramUpdates(offset);

            for (const update of updates) {
                offset = update.update_id + 1;

                const message = update.message;

                if (!message || typeof message.text !== "string") {
                    continue;
                }

                if (
                    message.chat.type !== "private" ||
                    String(message.from?.id) !== adminId
                ) {
                    continue;
                }

                try {
                    const reply = await handleAssistantMessage(
                        message.text
                    );

                    await sendTelegramMessage(
                        message.chat.id,
                        reply
                    );
                } catch (error) {
                    console.error("Assistant request failed");

                    await sendTelegramMessage(
                        message.chat.id,
                        "Unable to process your request. Please try again."
                    );
                }
            }
        } catch (error) {
            console.error("Telegram polling failed");

            await new Promise(resolve => setTimeout(resolve, 5000));
        }
    }
};