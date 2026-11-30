import Products from "../models/productModel.js";
import Order from "../models/orderModel.js";
import User from "../models/userModel.js";

export const getInventorySummary = async () => {
    const [totalProducts, availableProducts, outOfStock, lowStock] =
        await Promise.all([
            Products.countDocuments({
                isActive: true
            }),

            Products.countDocuments({
                isActive: true,
                stock: { $gt: 0 }
            }),

            Products.countDocuments({
                isActive: true,
                stock: 0
            }),

            Products.countDocuments({
                isActive: true,
                stock: { $gt: 0, $lte: 5 }
            })
        ]);

    return {
        totalProducts,
        availableProducts,
        outOfStock,
        lowStock
    };
};

export const getOrderSummary = async () => {
    const [total, pending, processing, shipped, delivered, cancelled] =
        await Promise.all([
            Order.countDocuments(),
            Order.countDocuments({ orderStatus: "pending" }),
            Order.countDocuments({ orderStatus: "processing" }),
            Order.countDocuments({ orderStatus: "shipped" }),
            Order.countDocuments({ orderStatus: "delivered" }),
            Order.countDocuments({ orderStatus: "cancelled" })
        ]);

    return {
        total,
        pending,
        processing,
        shipped,
        delivered,
        cancelled
    };
};

export const getRevenueSummary = async () => {
    const result = await Order.aggregate([
        {
            $match: {
                paymentStatus: "paid",
                orderStatus: { $ne: "cancelled" }
            }
        },
        {
            $group: {
                _id: null,
                totalRevenue: { $sum: "$totalAmount" },
                paidOrders: { $sum: 1 }
            }
        }
    ]);

    return {
        totalRevenue: result[0]?.totalRevenue || 0,
        paidOrders: result[0]?.paidOrders || 0
    };
};

export const getCustomerSummary = async () => {
    const [totalCustomers, activeCustomers, blockedCustomers] =
        await Promise.all([
            User.countDocuments({
                role: "user"
            }),
            User.countDocuments({
                role: "user",
                isActive: true,
                isBlocked: false
            }),
            User.countDocuments({
                role: "user",
                isBlocked: true
            })
        ]);

    return {
        totalCustomers,
        activeCustomers,
        blockedCustomers
    };
};