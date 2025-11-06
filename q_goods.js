

  import db from "./connect.js";

  const prods = await db.collection('products')
  .aggregate([
    {
      $group: {
        _id: null,
        total_goods_cost: { 
          $sum: { $multiply: ["$cost", "$stock_quantity"] } 
        }
      }
    }
  ]).toArray();
  
  
  console.log(JSON.stringify(prods, null, 2));