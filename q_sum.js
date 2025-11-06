

  import db from "./connect.js";

const prods = await db.collection('Suppliers')
    .aggregate([
        {
            $match: {
              order_date: {
                $gte: ISODate("2006-03-01"),
                $lt: ISODate("2006-06-01")
              }
            }
          },
          {
            $group: {
              _id: { $month: "$order_date" },
              order_count: { $sum: 1 }
            }
          },
          {
            $sort: { "_id": 1 }
          }
    ]
    ).toArray();


console.log(JSON.stringify(prods, null, 2));