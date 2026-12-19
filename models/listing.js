const mongoose=require("mongoose");
const Schema=mongoose.Schema;
const Review=require("./review.js");
const listingSchema=new Schema({
    title:{
        type:String,
        required:true,
    },
    description:String,

   

   
image: {
       url:String,
       filename:String,
},
price:Number,
location:String,
country:String,
    reviews:[
    {
        type:Schema.Types.ObjectId,
        ref:"Review",

    },
    ],
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User",
    },

geometry: {
    type: {
        type: String,
        enum: ["Point"],
        default: "Point"
    },
    coordinates: {
        type: [Number],
        default: undefined
    }
}

});
listingSchema.post("findOneAndDelete",async(listing)=>{
    if(listing){
        await Review.deleteMany({ _id: {$in: listing.reviews}});
    }
});
 //Using listing schema we are going to create a model.........
const Listing=mongoose.model("Listing",listingSchema);
module.exports=Listing;





// const mongoose = require("mongoose");
// const Schema = mongoose.Schema;
// const Review = require("./review.js");

// const listingSchema = new Schema({
//     title: {
//         type: String,
//         required: true,
//     },

//     description: String,

//     price: {
//         type: Number,
//         required: true,
//         min: 0
//     },

//     location: {
//         type: String,
//         required: true
//     },

//     country: {
//         type: String,
//         required: true
//     },

//     image: {
//         filename: {
//             type: String,
//             default: "listingimage"
//         },
//         url: {
//             type: String,
//             default: "https://images.unsplash.com/photo-1650564365557-b987ac5d219e?q=80&w=1170&auto=format&fit=crop",
//             set: (v) => v === "" ? undefined : v
//         }
//     },

//     reviews: [
//         {
//             type: Schema.Types.ObjectId,
//             ref: "Review",
//         }
//     ],

//     owner: {
//         type: Schema.Types.ObjectId,
//         ref: "User",
//     },
// });

// listingSchema.post("findOneAndDelete", async (listing) => {
//     if (listing) {
//         await Review.deleteMany({
//             _id: { $in: listing.reviews }
//         });
//     }
// });

// const Listing = mongoose.model("Listing", listingSchema);
// module.exports = Listing;











// const mongoose = require("mongoose");
// const Schema = mongoose.Schema;

// const listingSchema = new Schema({
//     title: {
//         type: String,
//         required: [true, "Title is required"],
//         trim: true,
//         minlength: [3, "Title must be at least 3 characters"]
//     },

//     description: {
//         type: String,
//         required: [true, "Description is required"],
//         trim: true
//     },

//     image: {
//         filename: {
//             type: String,
//             default: "listingimage"
//         },
//         url: {
//             type: String,
//             default: "https://images.unsplash.com/photo-1650564365557-b987ac5d219e"
//         }
//     },

//     price: {
//         type: Number,
//         required: [true, "Price is required"],
//         min: [1, "Price must be greater than zero"]
//     },

//     location: {
//         type: String,
//         required: [true, "Location is required"],
//         trim: true
//     },

//     country: {
//         type: String,
//         required: [true, "Country is required"],
//         trim: true
//     }
// });

// const Listing = mongoose.model("Listing", listingSchema);
// module.exports = Listing;
