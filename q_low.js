import db from "./connect.js";

const lowestPriceSuppliers = await db.collection('supplies')
.aggregate([
    {
        $lookup: {
            from: "products",
            localField: "product_id",
            foreignField: "_id",
            as: "product_info"
        }
    },
    {
        $unwind: "$product_info"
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
            _id: {
                product_type: "$product_info.type",
                vendor_id: "$vendor_id"
            },
            vendor_name: { $first: "$vendor_info.name" },
            product_type: { $first: "$product_info.type" },
            category: { $first: "$product_info.category" },
            min_unit_price: { $min: "$unit_price" },
            supply_count: { $sum: 1 },
            recent_supply_date: { $max: "$supply_date" }
        }
    },
    {
        $sort: {
            "product_type": 1,
            "min_unit_price": 1
        }
    },
    {
        $group: {
            _id: "$product_type",
            lowest_price_vendor: { $first: "$vendor_name" },
            lowest_price: { $first: "$min_unit_price" },
            category: { $first: "$category" },
            supply_count: { $first: "$supply_count" },
            recent_date: { $first: "$recent_supply_date" },
            all_vendors: {
                $push: {
                    vendor_name: "$vendor_name",
                    min_price: "$min_unit_price",
                    supply_count: "$supply_count"
                }
            }
        }
    },
    {
        $project: {
            product_type: "$_id",
            lowest_price_vendor: 1,
            lowest_price: 1,
            category: 1,
            supply_count: 1,
            recent_date: 1,
            all_vendors: 1,
            _id: 0
        }
    }
]).toArray();

console.log("Suppliers with lowest price for each product type:");
if (lowestPriceSuppliers.length === 0) {
    console.log("No supply data found");
} else {
    lowestPriceSuppliers.forEach((product, index) => {
        console.log(`\n${index + 1}. ${product.product_type} (${product.category}):`);
        console.log(`   Lowest Price Supplier: ${product.lowest_price_vendor}`);
        console.log(`   Lowest Price: ${product.lowest_price} rubles`);
        console.log(`   Recent Supply Date: ${product.recent_date}`);
        console.log(`   Total Supplies: ${product.supply_count}`);
        
        if (product.all_vendors.length > 1) {
            console.log(`   All Suppliers for ${product.product_type}:`);
            // Manually sort the vendors by price for display
            product.all_vendors.sort((a, b) => a.min_price - b.min_price);
            product.all_vendors.forEach((vendor, vendorIndex) => {
                console.log(`      ${vendorIndex + 1}. ${vendor.vendor_name} - ${vendor.min_price} rubles (${vendor.supply_count} supplies)`);
            });
        }
    });
}