
require("dotenv").config();
const mongoose = require("mongoose");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const Listing = require("./models/listing");

const client = mbxGeocoding({
    accessToken: process.env.MAP_TOKEN
});

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");

    const listings = await Listing.find({
        "geometry.coordinates": { $exists: false }
    });

    for (let listing of listings) {
        const response = await client.forwardGeocode({
            query: `${listing.location}, ${listing.country || "India"}`,
            limit: 1
        }).send();

        if (response.body.features.length) {
            await Listing.updateOne(
                { _id: listing._id },
                { $set: { geometry: response.body.features[0].geometry } }
            );
            console.log("Updated:", listing.title);
        } else {
            console.log("Not found:", listing.title);
        }
    }

    console.log("Migration completed!");
    await mongoose.disconnect();
}

main().catch(console.error);
