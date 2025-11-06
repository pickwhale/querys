import db from "./connect.js";

// Query 4: Suppliers who supplied goods for total amount > 70,000 rubles
const highValueSuppliers = await db.collection('supplies')
.aggregate([
    {
        $group: {
            _id: "$vendor_id",
            total_supply_amount: { $sum: "$total_amount" },
            supply_count: { $sum: 1 }
        }
    },
    {
        $match: {
            total_supply_amount: { $gt: 70000 }
        }
    },
    {
        $lookup: {
            from: "vendors",
            localField: "_id",
            foreignField: "_id",
            as: "vendor_info"
        }
    },
    {
        $unwind: "$vendor_info"
    },
    {
        $project: {
            vendor_name: "$vendor_info.name",
            city: "$vendor_info.address.city",
            total_supply_amount: 1,
            supply_count: 1
        }
    }
]).toArray();

console.log("Suppliers with total supply amount > 70,000 rubles:");
if (highValueSuppliers.length === 0) {
    console.log("No suppliers found with total supply amount over 70,000 rubles");
} else {
    highValueSuppliers.forEach((supplier, index) => {
        console.log(`\n${index + 1}. Supplier Information:`);
        console.log(`   Name: ${supplier.vendor_name}`);
        console.log(`   City: ${supplier.city}`);
        console.log(`   Total Supply Amount: ${supplier.total_supply_amount} rubles`);
        console.log(`   Number of Supplies: ${supplier.supply_count}`);
    });
}