
const Listing = require("../models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mongoose = require("mongoose");

const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({
    accessToken: mapToken
});

// Index Route
module.exports.index = async (req, res) => {
    const { search } = req.query;

    const allListings = search
        ? await Listing.find({
            location: { $regex: search, $options: "i" }
        }).populate("owner")
        : await Listing.find({}).populate("owner");

    res.render("listings/index", { allListings });
};

// New Listing Form
module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};


// Show Listing Route
module.exports.showListing = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate listing ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            req.flash("error", "Invalid listing ID!");
            return res.redirect("/listings");
        }

        // Find listing
        const allListings = await Listing.collection.find({}).toArray();

        const rawListing = allListings.find(
            item => item._id.toString() === id.trim()
        );

        if (!rawListing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        const listing = Listing.hydrate(rawListing);

        // Populate owner
        await listing.populate("owner");

        // Populate reviews and review authors
        await listing.populate({
            path: "reviews",
            populate: {
                path: "author"
            }
        });

        // Ensure reviews is always an array
        if (!listing.reviews) {
            listing.reviews = [];
        }

        res.render("listings/show.ejs", { listing });

    } catch (err) {
        console.log("SHOW LISTING ERROR:", err);
        res.status(500).send("Unable to load listing.");
    }
};


// Create Listing
module.exports.createListing = async (req, res) => {
    const response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 1
    }).send();

    const newListing = new Listing(req.body.listing);

    newListing.owner = req.user._id;

    if (req.file) {
        newListing.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    }

    if (response.body.features.length > 0) {
        newListing.geometry = response.body.features[0].geometry;
    }

    await newListing.save();

    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};


// Edit Listing Form
module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image?.url || "";

    if (originalImageUrl) {
        originalImageUrl = originalImageUrl.replace(
            "/upload",
            "/upload/w_250"
        );
    }

    res.render("listings/edit.ejs", {
        listing,
        originalImageUrl
    });
};


// Update Listing
module.exports.updateListing = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findByIdAndUpdate(
        id,
        { ...req.body.listing },
        { new: true, runValidators: true }
    );

    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }

    if (req.file) {
        listing.image = {
            url: req.file.path,
            filename: req.file.filename
        };

        await listing.save();
    }

    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};


// Delete Listing
module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;

    const deletedListing = await Listing.findByIdAndDelete(id);

    if (!deletedListing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }

    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};
