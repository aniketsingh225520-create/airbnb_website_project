const mongoose=require("mongoose");
const initdata=require("./data.js");
const Listing=require("../listing.js");
main().then(()=>{
    console.log("connected to db");
 }

 )
 .catch((err)=>{
    console.log(err);
 });
 // we are initializing a data base ...............
 async function main (){
    
    await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
 }
const initDB=async()=>{
    await Listing.deleteMany({});
    initdata.data=initdata.data.map((obj)=>({
      ...obj,owner:"6b21057761391a015602808d",
    }));
    await Listing.insertMany(initdata.data);
    console.log("database is initialized");
}
initDB();
