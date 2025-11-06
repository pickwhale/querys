import db from "./connect.js";

const highestPriceSupplier = await db.collection('supplies')
.aggregate([
    {
        $match: {
            supply_date: {
                $gte: new Date("2007-01-01"),
                $lt: new Date("2007-02-01")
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
        $sort: { unit_price: -1 }
    },
    {
        $limit: 1
    },
    {
        $project: {
            vendor_name: "$vendor_info.name",
            phone: "$vendor_info.phone",
            contact_person: "$vendor_info.address.contact_person",
            city: "$vendor_info.address.city",
            street: "$vendor_info.address.street",
            product_name: "$product_info.name",
            product_type: "$product_info.type",
            unit_price: 1,
            quantity: 1,
            total_amount: 1,
            supply_date: 1,
            supply_id: 1,
            delivery_status: 1
        }
    }
]).toArray();

console.log("Supplier who delivered goods at highest price in January 2007:");
console.log("============================================================");

if (highestPriceSupplier.length === 0) {
    console.log("No supply data found for January 2007");
} else {
    const supplier = highestPriceSupplier[0];
    console.log(`\n HIGHEST PRICE DELIVERY - JANUARY 2007`);
    console.log("========================================");
    console.log(` Supply ID: ${supplier.supply_id}`);
    console.log(` Date: ${supplier.supply_date}`);
    console.log(` Status: ${supplier.delivery_status}`);
    console.log(`\n SUPPLIER INFORMATION:`);
    console.log(`   Name: ${supplier.vendor_name}`);
    console.log(`   Phone: ${supplier.phone}`);
    console.log(`   Contact Person: ${supplier.contact_person}`);
    console.log(`   Address: ${supplier.street}, ${supplier.city}`);
    console.log(`\n DELIVERY DETAILS:`);
    console.log(`   Product: ${supplier.product_name}`);
    console.log(`   Type: ${supplier.product_type}`);
    console.log(`   Unit Price: ${supplier.unit_price} rubles`);
    console.log(`   Quantity: ${supplier.quantity} units`);
    console.log(`   Total Amount: ${supplier.total_amount} rubles`);
}