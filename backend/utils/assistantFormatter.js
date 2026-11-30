export const formatAssistantResponse = (command, data) => {
    switch (command) {
        case "stock":
            return `📦 *TORQUE RC - Inventory Summary*

Total products: ${data.totalProducts}
Available products: ${data.availableProducts}
Out of stock: ${data.outOfStock}
Low stock: ${data.lowStock}`;

        case "orders":
            return `📋 *TORQUE RC - Order Summary*

Total orders: ${data.total}
Pending: ${data.pending}
Processing: ${data.processing}
Shipped: ${data.shipped}
Delivered: ${data.delivered}
Cancelled: ${data.cancelled}`;

        case "revenue":
            return `💰 *TORQUE RC - Revenue Summary*

Total revenue: ₹${data.totalRevenue.toLocaleString("en-IN")}
Paid orders: ${data.paidOrders}`;

        case "users":
            return `👥 *TORQUE RC - Customer Summary*

Total customers: ${data.totalCustomers}
Active customers: ${data.activeCustomers}
Blocked customers: ${data.blockedCustomers}`;

        default:
            return `Welcome to Torque RC Admin Assistant!

Available commands:

📦 stock - Inventory summary
📋 orders - Order summary
💰 revenue - Revenue summary
👥 users - Customer summary`;
    }
};