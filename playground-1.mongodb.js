// Q1: Fetch all orders that are Delivered and payment method is UPI
db.orders.aggregate([
  { $match: { status: "Delivered", paymentMethod: "UPI" } }
]);


// Q2: Get each product from the items array as a separate document
db.orders.aggregate([
  { $unwind: "$items" }
]);


// Q3: Group orders by customerId and calculate total orders & total amount spent
db.orders.aggregate([
  { $unwind: "$items" },
  { $group: {
      _id: "$customerId",
      orderCount: { $sum: 1 },
      totalSpent: { $sum: { $multiply: ["$items.price", "$items.qty"] } }
  }}
]);


// Q4: Project customerName, totalItems, orderDate, city (hide _id)
db.orders.aggregate([
  { $project: {
      _id: 0,
      customerName: 1,
      totalItems: { $sum: "$items.qty" },
      orderDate: 1,
      city: "$location.city"
  }}
]);


// Q5: Find the top 3 customers who spent the highest total amount
db.orders.aggregate([
  { $unwind: "$items" },
  { $group: {
      _id: "$customerId",
      customerName: { $first: "$customerName" },
      totalSpent: { $sum: { $multiply: ["$items.price", "$items.qty"] } }
  }},
  { $sort: { totalSpent: -1 } },
  { $limit: 3 }
]);


// Q6: Most frequently purchased product
db.orders.aggregate([
  { $unwind: "$items" },
  { $group: {
      _id: "$items.product",
      totalSold: { $sum: "$items.qty" }
  }},
  { $sort: { totalSold: -1 } },
  { $limit: 1 }
]);


// Q7: Total revenue from orders placed only in Mumbai
db.orders.aggregate([
  { $match: { "location.city": "Mumbai" } },
  { $unwind: "$items" },
  { $group: {
      _id: null,
      totalRevenue: { $sum: { $multiply: ["$items.price", "$items.qty"] } }
  }}
]);


// Q8: Join orders with customer details (assume customers collection exists)
db.orders.aggregate([
  { $lookup: {
      from: "customers",
      localField: "customerId",
      foreignField: "customerId",
      as: "customerDetails"
  }},
  { $unwind: "$customerDetails" },
  { $project: {
      _id: 0,
      customerName: 1,
      membership: "$customerDetails.membership",
      phone: "$customerDetails.phone",
      totalOrderAmount: { $sum: { $map: {
          input: "$items",
          as: "i",
          in: { $multiply: ["$$i.price", "$$i.qty"] }
      }}}
  }}
]);


// Q9: Two outputs – deliveredOrdersCount and paymentSummary
db.orders.aggregate([
  { $facet: {
      deliveredOrdersCount: [
          { $match: { status: "Delivered" } },
          { $count: "totalDelivered" }
      ],
      paymentSummary: [
          { $group: { _id: "$paymentMethod", totalOrders: { $sum: 1 } } }
      ]
  }}
]);


// Q10: Final Challenge – customer summary with total spent, items, last order date, most expensive item
db.orders.aggregate([
  { $unwind: "$items" },
  { $group: {
      _id: "$customerId",
      customerName: { $first: "$customerName" },
      city: { $first: "$location.city" },
      totalAmountSpent: { $sum: { $multiply: ["$items.price", "$items.qty"] } },
      totalItems: { $sum: "$items.qty" },
      lastOrderDate: { $max: "$orderDate" },
      mostExpensiveItem: { $max: "$items.price" }
  }},
  { $project: {
      _id: 0,
      customerId: "$_id",
      customerName: 1,
      city: 1,
      totalAmountSpent: 1,
      totalItems: 1,
      lastOrderDate: 1,
      mostExpensiveItem: 1
  }}
]);