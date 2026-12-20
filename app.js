
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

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
const ExpressError = require("./utils/ExpressError.js");

const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("connect-flash");

const passport = require("passport");
const LocalStrategy = require("passport-local");

const User = require("./models/user.js");
const userRouter = require("./Routes/user.js");

const listings = require("./Routes/listing.js");
const reviews = require("./Routes/review.js");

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
    console.log("Database host:", mongoose.connection.host);
    console.log("Mongoose collection:", Listing.collection.name);

    const count = await Listing.countDocuments({});
    console.log("Listings count:", count);

    // Check listing and owner on Render
    const testListing = await Listing.findOne({
        title: "Funny Winter place"
    });

    console.log("LISTING FOUND:", testListing ? "YES" : "NO");
    console.log("LISTING OWNER ID:", testListing?.owner);

    // Check user directly
    const ownerCheck = await User.findById(
        "6b21057761391a015602808d"
    );

    console.log("USER COLLECTION:", User.collection.name);
    console.log("DIRECT USER FOUND:", ownerCheck ? "YES" : "NO");
    console.log("DIRECT USERNAME:", ownerCheck?.username);

    // Check Mongoose population
    if (testListing) {
        await testListing.populate("owner");

        console.log("POPULATED OWNER:", testListing.owner);
        console.log("OWNER NAME:", testListing.owner?.username);
    }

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
});
