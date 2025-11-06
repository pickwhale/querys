

  import db from "./connect.js";

const prods = await db.collection('vendors')
    .aggregate([
        {
            $group: {
              _id: "$address.city",
              supplier_count: { $sum: 1 }
            }
          }
    ]
    ).toArray();


console.log(JSON.stringify(prods, null, 2));
