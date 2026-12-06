const socketIO = require("socket.io")
const http = require("http")
const express = require("express")
const cors = require("cors")
const app = express();
const server = http.createServer(app)
const io = socketIO(server)
const dotenv = require("dotenv")
dotenv.config({
    path : "./.env"
})

app.use(express.json())
app.use(cors())

app.get("/", (req, res) => {
    res.send("hello world")
})


server.listen(process.env.PORT , ()=>{
    console.log("server running ")
}) 