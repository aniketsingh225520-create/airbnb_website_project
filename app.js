
if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const Listing = require("./models/listing.js");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");

const { listingSchema, reviewSchema } = require("./schema.js");
const Review = require("./models/review.js");

const listings = require("./Routes/listing.js");
const reviews = require("./Routes/review.js");

const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("connect-flash");

const passport = require("passport");
const LocalStrategy = require("passport-local");

const User = require("./models/user.js");
const userRouter = require("./Routes/user.js");

const dbUrl = process.env.ATLASDB_URL;

if (!dbUrl || !process.env.SECRET) {
    throw new Error("ATLASDB_URL or SECRET is missing");
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "public")));

async function main() {
    await mongoose.connect(dbUrl, {
        dbName: "Wanderlust"
    });

    console.log("Connected to MongoDB Atlas");
    console.log("Database name:", mongoose.connection.name);

    const count = await Listing.countDocuments({});
    console.log("Listings count:", count);

    console.log("Mongoose collection:", Listing.collection.name);

    // Check actual Atlas cluster
    console.log("DATABASE HOST:", mongoose.connection.host);

    // Check first five listing records
    const ids = await Listing.collection
        .find({}, { projection: { _id: 1, title: 1 } })
        .limit(5)
        .toArray();

    console.log("RENDER LISTING IDS:", ids);

    // Direct MongoDB test
    const test = await Listing.collection.findOne({
        _id: new mongoose.Types.ObjectId("6b23b97b13ba87628b7e131d")
    });

    console.log("RAW MONGODB TEST:", test);

    const store = MongoStore.create({
        client: mongoose.connection.getClient(),
        dbName: "Wanderlust",
        crypto: {
            secret: process.env.SECRET
        },
        touchAfter: 24 * 3600
    });

    store.on("error", (err) => {
        console.log("Session Store Error:", err);
    });

    const sessionOptions = {
        store,
        secret: process.env.SECRET,
        resave: false,
        saveUninitialized: true,
        cookie: {
            maxAge: 7 * 24 * 60 * 60 * 1000,
            httpOnly: true
        }
    };

    app.use(session(sessionOptions));
    app.use(flash());

    app.use(passport.initialize());
    app.use(passport.session());

    passport.use(new LocalStrategy(User.authenticate()));
    passport.serializeUser(User.serializeUser());
    passport.deserializeUser(User.deserializeUser());

    app.use((req, res, next) => {
        res.locals.success = req.flash("success");
        res.locals.error = req.flash("error");
        res.locals.currUser = req.user || null;
        next();
    });

    app.use("/listings", listings);
    app.use("/listings/:id/reviews", reviews);
    app.use("/", userRouter);

    app.use((req, res, next) => {
        next(new ExpressError(404, "Page not found!"));
    });

    app.use((err, req, res, next) => {
        const {
            statusCode = 500,
            message = "Something went wrong!"
        } = err;

        res.status(statusCode).render("error.ejs", { message });
    });

    const PORT = process.env.PORT || 8080;

    app.listen(PORT, () => {
        console.log(`Server is listening on port ${PORT}`);
    });
}

main().catch((err) => {
    console.error("Application Startup Error:", err);
})