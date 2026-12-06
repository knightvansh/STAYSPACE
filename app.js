  require("dotenv").config();
const express=require("express");
const cors = require("cors");
const app = express();
// app.use(cors());
// app.use(express.json());
const mongoose=require("mongoose");
const Listing=require("./models/listing.js");
const path = require("path");
const methodOverride=require("method-override");
const ejsMate=require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError=require("./utils/ExpressError.js");
const {listingSchema,reviewSchema}=require("./schema.js");

//require express session//
const session=require("express-session");
const { MongoStore } = require("connect-mongo");

const flash = require('connect-flash');
const passport=require("passport");
const LocalStrategy=require("passport-local");
// requires the model with Passport-Local Mongoose plugged in
const User = require('./models/user');


app.get("/", (req, res) => {
    res.redirect("/listings");
});

 app.use(express.json());
//review import
const Review = require("./models/review.js");
//routes
const listingRouter=require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const  userRouter = require("./routes/user.js");
const paymentRoutes = require('./routes/payment');
const dbUrl=process.env.ATLASDB_URL;

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
async function main(){
   await mongoose.connect(dbUrl);
}
main()
  . then(()=>{
      console.log("Connected to DB");
  })
  .catch((err)=>{
     console.log(err);
  })
//Use EJS for rendering pages and look for those pages inside views.
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.engine("ejs", ejsMate);
app.locals.success = [];
app.locals.error = [];

app.use(cors());

// middleware allows Express to understand data submitted from new.ejs.
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname,"/public")));

//express -session Initialization and using 
const store=MongoStore.create({
  mongoUrl:dbUrl,
   collectionName:
        process.env.NODE_ENV === "production"
            ? "sessions_production"
            : "sessions_development",

  crypto:{
      secret:process.env.SECRET,
  },
 touchAfter:24*3600,
})

store.on("error",(err)=>{
   console.log("ERROR IN MONGO SESSION STORE",err);
})
//  Session & Cookie Configuration
const  sessionOptions={
  store,
  secret:process.env.SECRET,
  resave:false, 
  saveUninitialized:false,
  cookie:{
        expires:new Date(Date.now()+7*24*60*60*1000),
        maxAge:7*24*60*60*1000,
        httpOnly:true,
  }
};
app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
// Passport Authentication Setup
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());  // insert User ID into the session 
passport.deserializeUser(User.deserializeUser());//Spread the user data on every page. 

app.use((req,res,next)=>{
  res.locals.success=req.flash("success") || [];
  res.locals.error = req.flash("error") || [];
  res.locals.currUser = req.user || null;
  next();
});
// Express  Router 
app.use("/listings", listingRouter);
app.use('/api/payment', paymentRoutes);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);
// Catch-all for undefined routes
app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found!"));
});
// Main error handler
app.use((err, req, res, next) => {
  console.error(`Request failed: ${req.method} ${req.originalUrl}`, err.stack || err);
  let { statusCode = 500, message = "Something went wrong!" } = err;
  if (res.headersSent) {
    return next(err);
  }
  res.status(statusCode).render("error.ejs", { message });
console.error(err);
console.error(err.stack);
});
/* Server setup */
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
