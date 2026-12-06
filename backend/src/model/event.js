const mongoose= require("mongoose")


const eventSchema= new mongoose.Schema({
    name : {
        type : String , 
        required:[true , "Please enter your event product name"]
    },
    description : {
        type : String , 
        required:[true , "Please enter your event product description"]
    },
    category :{
        type : String , 
        required:[true , "Please enter your event product category"]
    },
    startDate: {
        type : Date , 
        required : true ,
    },
    endDate: {
        type : Date , 
        required : true ,
    },
     status : {
      type : String,
      Default :"Running"

    },
    tags : {
         type : String ,
    },
    originalPrice : {
        type : Number
    },
    discountPrice :{
         type : Number,
          required:[true , "Please enter your event product discounted price "] 
    },
    stock :{
        type : Number,
          required:[true , "Please enter your event product stock "] 
    },
    images : [
        {
            public_id: {
                type: String,
                required: true,
            },
            url: {
                type: String,
                required: true,
            },
        },
    ],
    shopId:{
        type:String , 
        required:true
    },
    shop:{
        type:Object,
        required:true
    },
    sold_out:{
         type : Number,
         default : 0,
    },
    reviews: [
        {
            user: {
                type: Object,
            },
            rating: {
                type: Number,
            },
            comment: {
                type: String,
            },
            productId: {
                type: String,
            },
            orderId: {
                type: String,
            },
            createdAt: {
                type: Date,
                default: Date.now,
            },
        },
    ],
    ratings: {
        type: Number,
    },
    createdAt : {
        type:Date,
        default: Date.now()
    }
})

module.exports = mongoose.model("Event" , eventSchema)