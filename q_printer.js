import db from "./connect.js";

const suppliers = await db.collection('orders')
.aggregate([
    {
      $match: {
        order_date: {
          $gte: new Date("2006-06-01"),
          $lt: new Date("2006-09-01")
        }
      }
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
      $match: {
        "product_info.type": "Printer"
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
      $project: {
        vendor_name: { $arrayElemAt: ["$vendor_info.name", 0] },
        phone: { $arrayElemAt: ["$vendor_info.phone", 0] },
        product_name: { $arrayElemAt: ["$product_info.name", 0] },
        order_date: 1
      }
    }
  ]).toArray();

console.log("Vendors who supplied printers during summer 2006:");
if (suppliers.length === 0) {
  console.log("No matching records found");
} else {
  suppliers.forEach((supplier, index) => {
    console.log(`\n${index + 1}. supplier_message:`);
    console.log(`   name: ${supplier.vendor_name}`);
    console.log(`   phone: ${supplier.phone}`);
    console.log(`   product: ${supplier.product_name}`);
    console.log(`   order_date: ${supplier.order_date}`);
  });
}