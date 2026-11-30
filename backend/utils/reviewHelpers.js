import mongoose from "mongoose";
import Review from "../models/reviewModel.js";
import Order from "../models/orderModel.js";
import Products from "../models/productModel.js";

const toObjectId = (id) => new mongoose.Types.ObjectId(String(id));

export const recalculateProductRating = async (productId) => {
    const [stats] = await Review.aggregate([
        { $match: { product: toObjectId(productId) } },
        { $group: { _id: "$product", average: { $avg: "$rating" }, count: { $sum: 1 } } }
    ]);

    await Products.updateOne(
        { _id: productId },
        {
            rating: stats ? Math.round(stats.average * 10) / 10 : 0,
            reviewsCount: stats ? stats.count : 0
        }
    );
};

export const getRatingBreakdown = async (productId) => {
    const grouped = await Review.aggregate([
        { $match: { product: toObjectId(productId) } },
        { $group: { _id: "$rating", count: { $sum: 1 } } }
    ]);

    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    grouped.forEach(({ _id, count }) => {
        breakdown[_id] = count;
    });

    return breakdown;
};

export const hasPurchasedProduct = async (userId, productId) => {
    const order = await Order.exists({
        user: userId,
        orderStatus: "delivered",
        "items.product": productId
    });

    return Boolean(order);
};