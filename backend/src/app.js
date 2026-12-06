const path = require("path")

//config
if(process.env.NODE_ENV!== "production"){
   require("dotenv").config({ path: "./src/config/.env" });
}
const { connectCloudinary } = require("./config/cloudinary")
connectCloudinary()


const express = require("express")
const cookieParser = require("cookie-parser")
const bodyParser = require("body-parser")
const userController = require("./controllers/userController")
const shopController = require("./controllers/shopController")
const errorMiddleware = require("./middlewares/error");
const userRouter = require("./controllers/userController")
const shopRouter = require("./controllers/shopController")
const cors = require("cors");
const productRouter = require("./controllers/productController");
const eventRouter = require("./controllers/eventController");
const coupenCodeRouter = require("./controllers/coupenCodeController");
const paymentRouter = require("./controllers/paymentController");
const orderRouter = require("./controllers/orderController");
const messageRouter = require("./controllers/messageController");


const app= express()
app.set("trust proxy", 1)
app.use(express.json(
    {limit:"50mb"}
))
app.use(cookieParser())
app.use(bodyParser.urlencoded( {extended:true , limit:"50mb"}))
app.use("/" , express.static("uploads"))
app.use(cors({
    origin: process.env.FRONTEND_URL
      ? process.env.FRONTEND_URL.split(",").map((u) => u.trim())
      : "http://localhost:5173",
    credentials: true,
}));




//api test path
app.get("/" , (req,res)=>{
    res.send("server is running")
})




//import paths
app.use("/api/v2/user" , userRouter)
app.use("/api/v2/shop" , shopRouter)
app.use("/api/v2/product" , productRouter)
app.use("/api/v2/event" , eventRouter)
app.use("/api/v2/coupen" , coupenCodeRouter)
app.use("/api/v2/payment" , paymentRouter)
app.use("/api/v2/order" , orderRouter)
app.use("/api/v2/message" , messageRouter)




//error handling
app.use(errorMiddleware);



module.exports=app