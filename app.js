if(process.env.NODE_ENV!="production"){
require("dotenv").config();
}
const express = require("express");
const app = express();
const mongoose = require("mongoose");

const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");

const { listingSchema, reviewSchema } = require("./schema.js");

const Review = require("./models/review.js");

const listings = require("./Routes/listing.js");
const reviews = require("./Routes/review.js");
const session=require("express-session");
const MongoStore = require("connect-mongo").default;
const flash=require("connect-flash");
const passport=require("passport");
const LocalStrategy=require("passport-local");
const User=require("./models/user.js");
const userRouter=require("./Routes/user.js");
const dbUrl=process.env.ATLASDB_URL;
console.log("DB URL:", dbUrl.split("@")[1]);
 // connecting a database wanderlust..... with mongoose
 main().then(()=>{
    console.log("connected to db");
 }

 )
 .catch((err)=>{
    console.log(err);
 });
async function main() {
    await mongoose.connect(dbUrl, {
        dbName: "Wanderlust"
    });
    console.log("connected to db");
  console.log("Database name:", mongoose.connection.name);
    console.log("Listings count:", await mongoose.connection.db.collection("listings").countDocuments({}));
}
   

main().catch(err => console.log(err));
 app.set("view engine","ejs");
 app.set("views",path.join(__dirname,"views"));
 app.use(express.urlencoded({extended:true}));
 app.use(methodOverride("_method"));
 app.engine('ejs', ejsMate);

 app.use(express.static(path.join(__dirname, "public")));
const store=MongoStore.create({
   mongoUrl:dbUrl,
   crypto:{
      secret:process.env.SECRET,
   },
   touchAfter:24*3600,
});
store.on("error",(err)=>{
   console.log("ERROR in MONGO SESSION STORE",err);
});
 const sessionOptions={
   store,
   secret:process.env.SECRET,
   resave:false,
   saveUninitialized:true,
   cookie:{
      expires:Date.now()+7*24*60*60*1000,
      maxAge:7*24*60*60*1000,
      httpOnly:true,
   },
 };

 app.use(session(sessionOptions));
 app.use(flash());
 app.use(passport.initialize());
 app.use(passport.session());
 passport.use(new LocalStrategy(User.authenticate()));
 passport.serializeUser(User.serializeUser());
 passport.deserializeUser(User.deserializeUser());
 app.use((req,res,next)=>{
   res.locals.success=req.flash("success");
   res.locals.error=req.flash("error");
   res.locals.currUser=req.user;
   next();
 });

//    let registeredUser=await User.register(fakeUser,"helloworld");
//    res.send(registeredUser);

//  });
// const validateListing=(req,res,next)=>{
//      let {error}=listingSchema.validate(req.body);
   
//    if(error){
//       throw new ExpressError(400,error);
//    }else{
//       next();
//    }
// }
// const validateReview=(req,res,next)=>{
//    let{error}=reviewSchema.validate(req.body);
//    if(error){
//       let errMsg=error.details.map((el)=>el.message).join(",");
//       throw new ExpressError(400,errMsg);
//    } else{
//       next();
//    }
// };

 





app.use("/listings",listings);
app.use("/listings/:id/reviews",reviews);
app.use("/",userRouter);

//  app.get("/testListing",async (req,res)=>{
//        let sampleListing=new Listing({
//          title:"My new Villa",
//          description:"By the beach",
//          price:1200,
//          location:"Calangute, Goa",
//          country:"India",

//        });
//        await sampleListing.save();
//        console.log("sample was saved");
//        res.send("successfull testing");
//  });
app.use((req,res,next)=>{
   next(new ExpressError(404,"Page not found!"));
});
 app.use((err,req,res,next)=>{
   let{statusCode=500,message="Something went wrong!"}=err;
   res.status(statusCode).render("error.ejs",{message});
   // res.status(statusCode).send(message);
  });


//starting server at 8080 port........
 app.listen(8080, ()=> {
    console.log("server is listening to  port 8080");
 });