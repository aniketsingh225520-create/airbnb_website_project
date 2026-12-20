const Listing=require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken=process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken});
const mongoose = require("mongoose");
module.exports.index = async (req, res) => {
    const { search } = req.query;

    const allListings = search
        ? await Listing.find({
            location: { $regex: search, $options: "i" }
          })
        : await Listing.find({});
                
    res.render("listings/index", { allListings });
};
 
module.exports.showListing = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate listing ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            req.flash("error", "Invalid listing ID!");
            return res.redirect("/listings");
        }

        // Fetch directly from MongoDB
        const rawListing = await Listing.collection.findOne({
            _id: new mongoose.Types.ObjectId(id)
        });

        console.log("RAW LISTING FOUND:", rawListing ? "YES" : "NO");

        if (!rawListing) {
            req.flash("error", "Listing you requested for does not exist!");
            return res.redirect("/listings");
        }

        // Convert into Mongoose document
        const listing = Listing.hydrate(rawListing);

        // Populate reviews and owner
        await listing.populate({
            path: "reviews",
            populate: {
                path: "author"
            }
        });

        await listing.populate("owner");

        res.render("listings/show.ejs", { listing });

    } catch (err) {
        console.log("SHOW LISTING ERROR:", err);
        res.status(500).send("Unable to load listing.");
    }
};

 module.exports.createListing=async(req,res,next)=>{
let response=await geocodingClient.forwardGeocode({
  query: req.body.listing.location,
  limit: 1,
})
  .send();
  
  
 
  let url=req.file.path;
  let filename=req.file.filename;
 const newListing=new Listing(req.body.listing);
//  console.log("Submitted title:", JSON.stringify(newListing.title));
// console.log("Submitted price:", newListing.price);
//  await newListing.validate();
 newListing.owner=req.user._id;
 newListing.image={url,filename};
 newListing.geometry=response.body.features[0].geometry;
 let savedListing=await newListing.save();
 console.log(savedListing);
 req.flash("success","New Listing Created!");
 res.redirect("/listings");
   
   
   
   
 };
module.exports.renderEditForm=async(req,res)=>{
     let {id}=req.params;
   const listing=await Listing.findById(id);
     if(!listing){
    req.flash("error","Listing you requested for does not exist!");
    console.log("Price:", listing.price);
console.log("Country:", listing.country);
console.log("Location:", listing.location);

res.render("listings/edit.ejs", { listing });
     return res.redirect("/listings");
   }
   let originalImageUrl=listing.image.url;
   originalImageUrl=originalImageUrl.replace("/upload","/upload/,w_250");
   res.render("listings/edit.ejs",{listing,originalImageUrl});
};

module.exports.updateListing=async(req,res)=>{
   
         let {id}=req.params;
      let listing= await Listing.findByIdAndUpdate(id,{...req.body.listing});
      if(typeof req.file!=="undefined"){
       let url=req.file.path;
  let filename=req.file.filename;
  listing.image={url,filename};
  await listing.save();
      }
         req.flash("success","Listing Updated!")
         res.redirect(`/listings/${id}`);
};


module.exports.destroyListing=async(req,res)=>{
     let {id}=req.params;
     let deletedListing=await Listing.findByIdAndDelete(id);
     console.log(deletedListing);
     req.flash("success","Listing Deleted!")
     res.redirect("/listings");
};

