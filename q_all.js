import db from "./connect.js";

const spring2006Stats = await db.collection('orders')
.aggregate([
    {
        $match: {
            order_date: {
                $gte: new Date("2006-03-01"),
                $lt: new Date("2006-06-01")
            }
        }
    },
    {
        $addFields: {
            month: { $month: "$order_date" },
            month_name: {
                $switch: {
                    branches: [
                        { case: { $eq: [{ $month: "$order_date" }, 3] }, then: "March" },
                        { case: { $eq: [{ $month: "$order_date" }, 4] }, then: "April" },
                        { case: { $eq: [{ $month: "$order_date" }, 5] }, then: "May" }
                    ],
                    default: "Unknown"
                }
            }
        }
    },
    {
        $group: {
            _id: "$month",
            month_name: { $first: "$month_name" },
            order_count: { $sum: 1 },
            total_quantity: { $sum: "$quantity" },
            total_amount: { $sum: "$total_amount" },
            average_order_value: { $avg: "$total_amount" },
            unique_customers: { $addToSet: "$customer" },
            unique_vendors: { $addToSet: "$vendor_id" }
        }
    },
    {
        $project: {
            month: "$_id",
            month_name: 1,
            order_count: 1,
            total_quantity: 1,
            total_amount: 1,
            average_order_value: { $round: ["$average_order_value", 2] },
            customer_count: { $size: "$unique_customers" },
            vendor_count: { $size: "$unique_vendors" },
            _id: 0
        }
    },
    {
        $sort: { month: 1 }
    }
]).toArray();

console.log("ORDER STATISTICS - SPRING 2006 (March, April, May)");
console.log("==================================================");
console.log("");

// Create a formatted table
const months = ["March", "April", "May"];
const statsMap = {};
spring2006Stats.forEach(stat => {
    statsMap[stat.month_name] = stat;
});

// Display results in a table format
console.log("┌──────────┬──────────────┬────────────┬──────────────┬────────────┬──────────────┬──────────────┐");
console.log("│  Month   │ Order Count  │ Total Qty  │ Total Amount │ Avg Order  │  Customers   │   Vendors    │");
console.log("├──────────┼──────────────┼────────────┼──────────────┼────────────┼──────────────┼──────────────┤");

months.forEach(month => {
    const stat = statsMap[month] || {
        month_name: month,
        order_count: 0,
        total_quantity: 0,
        total_amount: 0,
        average_order_value: 0,
        customer_count: 0,
        vendor_count: 0
    };

    console.log(
        `│ ${month.padEnd(8)} │ ${stat.order_count.toString().padEnd(12)} │ ${stat.total_quantity.toString().padEnd(10)} │ ${stat.total_amount.toString().padEnd(12)} │ ${stat.average_order_value.toString().padEnd(10)} │ ${stat.customer_count.toString().padEnd(12)} │ ${stat.vendor_count.toString().padEnd(12)} │`
    );
});

console.log("└──────────┴──────────────┴────────────┴──────────────┴────────────┴──────────────┴──────────────┘");

// Summary statistics
const totalOrders = spring2006Stats.reduce((sum, stat) => sum + stat.order_count, 0);
const totalQuantity = spring2006Stats.reduce((sum, stat) => sum + stat.total_quantity, 0);
const totalAmount = spring2006Stats.reduce((sum, stat) => sum + stat.total_amount, 0);

console.log("\n SUMMARY:");
console.log(`   Total Orders: ${totalOrders}`);
console.log(`   Total Quantity: ${totalQuantity} units`);
console.log(`   Total Revenue: ${totalAmount} rubles`);
console.log(`   Average Monthly Orders: ${(totalOrders / 3).toFixed(1)}`);
console.log(`   Average Monthly Revenue: ${(totalAmount / 3).toFixed(2)} rubles`);