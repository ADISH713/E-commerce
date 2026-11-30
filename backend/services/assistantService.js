import {
    getInventorySummary,
    getOrderSummary,
    getRevenueSummary,
    getCustomerSummary
} from "./adminAssistantService.js";
import { formatAssistantResponse } from "../utils/assistantFormatter.js";
import { identifyCommand } from "./aiService.js";

export const executeCommand = async (message) => {
    const command = typeof message === "string"
        ? message.trim().toLowerCase()
        : "";

    switch (command) {
        case "stock":
            return await getInventorySummary();

        case "orders":
            return await getOrderSummary();

        case "revenue":
            return await getRevenueSummary();

        case "users":
            return await getCustomerSummary();

        default:
            return null;
    }
};

export const handleAssistantMessage = async (message) => {
    if (typeof message !== "string" || !message.trim()) {
        return formatAssistantResponse("unknown", null);
    }

    let command = message.trim().toLowerCase();

    const directCommands = [
        "stock",
        "orders",
        "revenue",
        "users"
    ];

    if (!directCommands.includes(command)) {
    try {
        command = await identifyCommand(message);
    } catch (error) {
        console.error("AI classification failed:", error.status);

        return `⚠️ AI assistant is temporarily unavailable.

You can still use these commands:

📦 stock - Inventory summary
📋 orders - Order summary
💰 revenue - Revenue summary
👥 users - Customer summary`;
    }
}

    const data = await executeCommand(command);

    return formatAssistantResponse(command, data);
};