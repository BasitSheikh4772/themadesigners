require("dotenv").config();
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const app = express();

app.use(cors());
app.use(express.json());

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
});
app.use(limiter);

app.use("/auth", require("./routes/auth"));
app.use("/campaigns", require("./routes/campaign"));

app.get("/", (req, res) => res.send("API Running"));

const port = process.env.PORT || 5001;
app.listen(port, () => console.log(`Server running on ${port}`));
