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

        signal: AbortSignal.timeout(15000),

        headers: {
            "Authorization": `Bearer ${accessToken}`,
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            messaging_product: "whatsapp",
            recipient_type: "individual",
            to,
            type: "text",
            text: {
                preview_url: false,
                body: message.slice(0, 4000)
            }
        })
    });

    const data = await response.json();

    if (!response.ok) {
        console.error("WhatsApp API failed:", {
            status: response.status,
            code: data.error?.code
        });

        throw new Error("Failed to send WhatsApp message");
    }

    return data;
};