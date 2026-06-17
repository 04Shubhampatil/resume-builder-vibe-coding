import 'dotenv/config';
import app from "./app.js";
import DB_Connection from "./db/db.js";


DB_Connection(process.env.DB_URI)
.then(()=>{
   const port = process.env.PORT || 5500;
   app.listen(port, ()=>{
     console.log(`server running on ${port}`);
   });
})
.catch((error)=>{
  console.log(error);
})