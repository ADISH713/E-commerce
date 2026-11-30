const formatCurrency = (amount) => {
    return `₹${amount.toLocaleString("en-IN")}`;
};


export const formatAssistantResponse = (command, data) => {
    switch (command) {

        case "stock":
            return `📦 TORQUE RC - Inventory Summary

Total products: ${data.totalProducts}
Available products: ${data.availableProducts}
Out of stock: ${data.outOfStock}
Low stock: ${data.lowStock}`;


        case "orders":
            return `📋 TORQUE RC - Order Summary

Total orders: ${data.total}
Pending: ${data.pending}
Processing: ${data.processing}
Shipped: ${data.shipped}
Delivered: ${data.delivered}
Cancelled: ${data.cancelled}`;


        case "revenue":
            return `💰 TORQUE RC - Revenue Summary

Total revenue: ${formatCurrency(data.totalRevenue)}
Paid orders: ${data.paidOrders}`;


        case "users":
            return `👥 TORQUE RC - Customer Summary

Total customers: ${data.totalCustomers}
Active customers: ${data.activeCustomers}
Blocked customers: ${data.blockedCustomers}`;


        case "today_revenue":
        case "monthly_revenue": {
            const period = command === "today_revenue"
                ? "Today"
                : "This Month";

            return `💰 Revenue - ${period} (IST)

Revenue: ${formatCurrency(data.totalRevenue)}
Paid orders: ${data.paidOrders}

Based on paid, non-cancelled orders placed during this period.`;
        }


        case "today_orders":
        case "monthly_orders": {
            const period = command === "today_orders"
                ? "Today"
                : "This Month";

            return `📋 Orders - ${period} (IST)

Total orders placed: ${data.total}
Includes cancelled orders.`;
        }


        case "low_stock": {
            if (!data.length) {
                return "✅ No low-stock products found.";
            }

            const products = data.map((product, index) =>
                `${index + 1}. ${product.name}
   Stock: ${product.stock}
   Price: ${formatCurrency(product.price)}`
            ).join("\n\n");

            return `⚠️ TORQUE RC - Low Stock Products

${products}

Showing up to 20 products with 1–5 units remaining.`.slice(0, 3900);
        }


        case "best_sellers": {
            if (!data.length) {
                return "No paid sales found yet.";
            }

            const products = data.map((product, index) =>
                `${index + 1}. ${product.name}
   Units sold: ${product.totalSold}`
            ).join("\n\n");

            return `🏆 TORQUE RC - Best Selling Products

${products}

Based on all-time paid, non-cancelled orders.`.slice(0, 3900);
        }


        case "product_stock": {
            if (!data.length) {
                return "🔍 No matching active products found.";
            }

            const products = data.map((product, index) =>
                `${index + 1}. ${product.name}
   Price: ${formatCurrency(product.price)}
   Stock: ${product.stock}
   Status: ${product.stock > 0
                    ? "Available"
                    : "Out of stock"}`
            ).join("\n\n");

            return `🔍 TORQUE RC - Product Availability

${products}

Showing up to 10 matching products.`.slice(0, 3900);
        }


        default:
            return `🤖 TORQUE RC Admin Assistant

Available commands:

📦 INVENTORY
stock
low_stock
product_stock <product name>

📋 ORDERS
orders
today_orders
monthly_orders

💰 REVENUE
revenue
today_revenue
monthly_revenue

🏆 SALES
best_sellers

👥 CUSTOMERS
users

You can also ask questions in natural language.`;
    }
};