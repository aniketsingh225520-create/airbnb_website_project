const Listing = require("../models/listing");
const Review = require("../models/review");
const mongoose = require("mongoose");
// Create Review
module.exports.createReview = async (req, res) => {
    const { id } = req.params;

    try {
        // Find listing
        const rawListing = await Listing.collection.findOne({
            $expr: {
                $eq: [{ $toString: "$_id" }, id.trim()]
            }
        });

        if (!rawListing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        // Create review
        const newReview = new Review(req.body.review);
        newReview.author = req.user._id;

        await newReview.save();

        // Add review ID without Mongoose version checking
        const result = await Listing.collection.updateOne(
            { _id: rawListing._id },
            { $push: { reviews: newReview._id } }
        );

        if (result.modifiedCount !== 1) {
            await Review.findByIdAndDelete(newReview._id);
            req.flash("error", "Unable to attach review to listing!");
            return res.redirect(`/listings/${id}`);
        }

        req.flash("success", "New Review Created!");
        res.redirect(`/listings/${id}`);

    } catch (err) {
        console.log("CREATE REVIEW ERROR:", err);
        res.status(500).send("Unable to create review.");
    }
};

// Delete Review
module.exports.destroyReview = async (req, res) => {
    const { id, reviewId } = req.params;

    try {
        // Find listing using the working ID comparison
        const allListings = await Listing.collection.find({}).toArray();

        const rawListing = allListings.find(
            item => item._id.toString() === id.trim()
        );

        if (!rawListing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        const listing = Listing.hydrate(rawListing);

        // Check whether review exists
        const review = await Review.findById(reviewId);

        if (!review) {
            req.flash("error", "Review not found!");
            return res.redirect(`/listings/${id}`);
        }

        // Remove review reference from listing
        listing.reviews.pull(reviewId);
        await listing.save();

        // Delete review document
        await Review.findByIdAndDelete(reviewId);

        req.flash("success", "Review Deleted!");
        res.redirect(`/listings/${id}`);

    } catch (err) {
        console.log("DELETE REVIEW ERROR:", err);
        res.status(500).send("Unable to delete review.");
    }
};
