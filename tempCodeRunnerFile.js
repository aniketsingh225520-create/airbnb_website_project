
// const mongoose = require("mongoose");
// const fs = require("fs");

// async function exportListings() {
//     await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");

//     const listings = await mongoose.connection.db
//         .collection("listings")
//         .find({})
//         .toArray();

//     fs.writeFileSync(
//         "listings.json",
//         JSON.stringify(listings, null, 2)
//     );

//     console.log("Listings exported successfully!");
//     await mongoose.disconnect();
// }

// exportListings();

