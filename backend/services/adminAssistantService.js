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

// Generate date ranges using Indian Standard Time

const getDateRange = (period) => {
    const istOffset = 330 * 60 * 1000;

    const now = new Date(Date.now() + istOffset);

    const year = now.getUTCFullYear();
    const month = now.getUTCMonth();
    const day = now.getUTCDate();

    const start = period === "today"
        ? Date.UTC(year, month, day)
        : Date.UTC(year, month, 1);

    const end = period === "today"
        ? Date.UTC(year, month, day + 1)
        : Date.UTC(year, month + 1, 1);

    return {
        $gte: new Date(start - istOffset),
        $lt: new Date(end - istOffset)
    };
};


// Today's or monthly revenue

export const getPeriodRevenue = async (period) => {
    const result = await Order.aggregate([
        {
            $match: {
                paymentStatus: "paid",
                orderStatus: { $ne: "cancelled" },
                createdAt: getDateRange(period)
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


// Today's or monthly orders

export const getPeriodOrders = async (period) => {
    const total = await Order.countDocuments({
        createdAt: getDateRange(period)
    });

    return { total };
};


// Low-stock product details

export const getLowStockProducts = async () => {
    return await Products.find({
        isActive: true,
        stock: { $gt: 0, $lte: 5 }
    })
        .select("name stock price -_id")
        .sort({ stock: 1 })
        .limit(20)
        .lean();
};


// Top five best-selling products

export const getBestSellingProducts = async () => {
    return await Order.aggregate([
        {
            $match: {
                paymentStatus: "paid",
                orderStatus: { $ne: "cancelled" }
            }
        },
        {
            $unwind: "$items"
        },
        {
            $group: {
                _id: "$items.product",
                name: { $first: "$items.name" },
                totalSold: { $sum: "$items.quantity" }
            }
        },
        {
            $sort: { totalSold: -1, _id: 1 }
        },
        {
            $limit: 5
        }
    ]);
};


// Search specific product availability

export const getProductStock = async (productName) => {
    if (
        typeof productName !== "string" ||
        !productName.trim() ||
        productName.length > 100
    ) {
        return [];
    }

    const escapedName = productName.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );

    return await Products.find({
        isActive: true,
        name: {
            $regex: escapedName,
            $options: "i"
        }
    })
        .select("name stock price -_id")
        .sort({ name: 1 })
        .limit(10)
        .lean();
};