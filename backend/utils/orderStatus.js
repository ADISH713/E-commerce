export const ORDER_TRANSITIONS = {
    pending: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: []
};

export const getAllowedNextStatuses = (order) => {
    const next = ORDER_TRANSITIONS[order.orderStatus] || [];

    if (order.paymentMethod !== "cod" && order.paymentStatus !== "paid") {
        return next.filter((status) => status === "cancelled");
    }

    return next;
};

export const stockWasReduced = (order) =>
    order.paymentMethod !== "upi" || order.paymentStatus === "paid";