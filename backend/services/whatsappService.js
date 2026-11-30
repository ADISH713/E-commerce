export const sendWhatsAppMessage = async (to, message) => {
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const apiVersion = process.env.WHATSAPP_API_VERSION;

    if (!accessToken || !phoneNumberId || !apiVersion) {
        throw new Error("WhatsApp API configuration missing");
    }

    const url = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;

    const response = await fetch(url, {
        method: "POST",

        headers: {
            "Authorization": `Bearer ${accessToken}`,
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            messaging_product: "whatsapp",
            to,
            type: "text",
            text: {
                body: message
            }
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error?.message || "Failed to send WhatsApp message"
        );
    }

    return data;
};