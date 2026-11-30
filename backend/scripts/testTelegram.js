import dotenv from "dotenv";

dotenv.config();

const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_ADMIN_ID;

const response = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            chat_id: chatId,
            text: "Hello! Torque RC Admin Assistant is connected successfully."
        })
    }
);

const data = await response.json();

console.log(JSON.stringify(data, null, 2));