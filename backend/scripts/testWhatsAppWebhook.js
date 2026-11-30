import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

const payload = {
    entry: [
        {
            changes: [
                {
                    value: {
                        messages: [
                            {
                                from: process.env.ADMIN_WHATSAPP_NUMBER,
                                type: "text",
                                text: {
                                    body: "stock"
                                }
                            }
                        ]
                    }
                }
            ]
        }
    ]
};

const body = JSON.stringify(payload);

const signature = "sha256=" + crypto
    .createHmac("sha256", process.env.META_APP_SECRET)
    .update(body)
    .digest("hex");

const response = await fetch(
    "http://localhost:5000/api/whatsapp/webhook",
    {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Hub-Signature-256": signature
        },
        body
    }
);

console.log("Status:", response.status);
console.log("Response:", await response.text());