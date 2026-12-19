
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
    await Listing.insertMany(initdata.data);
    console.log("database is initialized");
}
initDB();