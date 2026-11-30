const callTelegramAPI = async (method, payload) => {
    const token = process.env.TELEGRAM_BOT_TOKEN;

    if (!token) {
        throw new Error("Telegram bot token is missing");
    }

    const response = await fetch(
        `https://api.telegram.org/bot${token}/${method}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        }
    );

    const data = await response.json();

    if (!response.ok || !data.ok) {
        throw new Error(data.description || "Telegram API error");
    }

    return data.result;
};

export const sendTelegramMessage = async (chatId, message) => {
    return await callTelegramAPI("sendMessage", {
        chat_id: chatId,
        text: message
    });
};

export const getTelegramUpdates = async (offset) => {
    return await callTelegramAPI("getUpdates", {
        offset,
        timeout: 30,
        allowed_updates: ["message"]
    });
};