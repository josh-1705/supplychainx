const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const shipmentRoutes = require("./routes/shipmentRoutes");
const supplierRoutes = require("./routes/suppliers");
const transactionRoutes =
require("./routes/transactionRoutes");

const app = express();

const server = http.createServer(app);

const io = new Server(server, {

cors: {


origin: process.env.CLIENT_URL || "http://localhost:3000",

methods: ["GET", "POST", "PUT"]


}

});

/*
MIDDLEWARES
*/

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000"
}));

app.use(express.json());

app.use((req, res, next) => {

req.io = io;

next();

});

/*
ROUTES
*/

app.use(
"/api/auth",
authRoutes
);

app.use(
"/api/shipments",
shipmentRoutes
);

app.use(
"/api/suppliers",
supplierRoutes
);
app.use(
"/api/transactions",
transactionRoutes
);

/*
MONGODB CONNECTION
*/

mongoose.connect(
process.env.MONGO_URI
)

.then(() => {

console.log(
"MongoDB Connected"
);

})

.catch((err) => {

console.log(err);

});

/*
TEST ROUTE
*/

app.get("/", (req, res) => {

res.send(
"Backend Running"
);

});

/*
SOCKET.IO
*/

io.on("connection", (socket) => {

console.log(
"User Connected"
);

});

/*
START SERVER
*/

const PORT =
process.env.PORT || 5000;

server.listen(PORT, () => {

console.log(
`Server running on ${PORT}`
);

});


