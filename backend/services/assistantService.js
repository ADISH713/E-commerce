import {
    getInventorySummary,
    getOrderSummary,
    getRevenueSummary,
    getCustomerSummary,
    getPeriodRevenue,
    getPeriodOrders,
    getLowStockProducts,
    getBestSellingProducts,
    getProductStock
} from "./adminAssistantService.js";

import {
    formatAssistantResponse
} from "../utils/assistantFormatter.js";

import { identifyCommand } from "./aiService.js";


const directCommands = [
    "stock",
    "orders",
    "revenue",
    "users",
    "today_revenue",
    "monthly_revenue",
    "low_stock",
    "best_sellers",
    "today_orders",
    "monthly_orders"
];


export const executeCommand = async (
    message,
    productName = ""
) => {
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

        case "today_revenue":
            return await getPeriodRevenue("today");

        case "monthly_revenue":
            return await getPeriodRevenue("month");

        case "today_orders":
            return await getPeriodOrders("today");

        case "monthly_orders":
            return await getPeriodOrders("month");

        case "low_stock":
            return await getLowStockProducts();

        case "best_sellers":
            return await getBestSellingProducts();

        case "product_stock":
            return await getProductStock(productName);

        default:
            return null;
    }
};


export const handleAssistantMessage = async (message) => {
    if (typeof message !== "string" || !message.trim()) {
        return formatAssistantResponse("unknown", null);
    }

    const text = message.trim();

    let command = text.toLowerCase();
    let productName = "";

    if (command.startsWith("product_stock ")) {
        productName = text.slice("product_stock ".length).trim();
        command = "product_stock";

    } else if (command === "help" || command === "/start") {
        return formatAssistantResponse("unknown", null);

    } else if (!directCommands.includes(command)) {
        try {
            const result = await identifyCommand(text);

            command = result.command;
            productName = result.productName;

        } catch (error) {
            console.error("AI classification failed:", error.status);

            return `⚠️ AI assistant is temporarily unavailable.

${formatAssistantResponse("unknown", null)}`;
        }
    }

    if (command === "product_stock" && !productName) {
        return "Please specify the product name.";
    }

    const data = await executeCommand(command, productName);

    return formatAssistantResponse(command, data);
};