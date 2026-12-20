
module.exports.createReview = async (req, res) => {
    const { id } = req.params;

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

        const newReview = new Review(req.body.review);
        newReview.author = req.user._id;

        if (!Array.isArray(listing.reviews)) {
            listing.reviews = [];
        }

        listing.reviews.push(newReview._id);

        await newReview.save();
        await listing.save();

        req.flash("success", "New Review Created!");
        res.redirect(`/listings/${listing._id}`);

    } catch (err) {
        console.log("CREATE REVIEW ERROR:", err);
        res.status(500).send("Unable to create review.");
    }
};
