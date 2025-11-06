import db from "./connect.js";

const december2006Sales = await db.collection('orders')
.aggregate([
    {
        $match: {
            order_date: {
                $gte: new Date("2006-12-01"),
                $lt: new Date("2007-01-01")
            }
        }
    },
    {
        $lookup: {
            from: "vendors",
            localField: "vendor_id",
            foreignField: "_id",
            as: "vendor_info"
        }
    },
    {
        $unwind: "$vendor_info"
    },
    {
        $group: {
            _id: "$vendor_id",
            vendor_name: { $first: "$vendor_info.name" },
            vendor_city: { $first: "$vendor_info.address.city" },
            total_quantity_sold: { $sum: "$quantity" },
            total_amount: { $sum: "$total_amount" },
            order_count: { $sum: 1 },
            customers: { $addToSet: "$customer" }
        }
    },
    {
        $project: {
            vendor_name: 1,
            vendor_city: 1,
            total_quantity_sold: 1,
            total_amount: 1,
            order_count: 1,
            customer_count: { $size: "$customers" },
            _id: 0
        }
    },
    {
        $sort: { total_quantity_sold: -1 }
    }
]).toArray();

console.log("Total goods sold by each supplier in December 2006:");
console.log("===================================================");

if (december2006Sales.length === 0) {
    console.log("No sales data found for December 2006");
} else {
    december2006Sales.forEach((supplier, index) => {
        console.log(`\n${index + 1}. ${supplier.vendor_name}`);
        console.log(`   City: ${supplier.vendor_city}`);
        console.log(`   Total Quantity Sold: ${supplier.total_quantity_sold} units`);
        console.log(`   Total Amount: ${supplier.total_amount} rubles`);
        console.log(`   Number of Orders: ${supplier.order_count}`);
        console.log(`   Number of Customers: ${supplier.customer_count}`);
    });

    // Summary statistics
    const totalSold = december2006Sales.reduce((sum, supplier) => sum + supplier.total_quantity_sold, 0);
    const totalAmount = december2006Sales.reduce((sum, supplier) => sum + supplier.total_amount, 0);
    
    console.log("\n===================================================");
    console.log("SUMMARY FOR DECEMBER 2006:");
    console.log(`Total Suppliers with Sales: ${december2006Sales.length}`);
    console.log(`Total Goods Sold: ${totalSold} units`);
    console.log(`Total Sales Amount: ${totalAmount} rubles`);
}