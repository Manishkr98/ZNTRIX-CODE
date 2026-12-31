import dotenv from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';

dotenv.config()

const port = process.env.PORT || 3000

app.get("/", (req, res) => {
    res.send("Application under development !")
})
connectDB()
    .then(() => {
        app.listen(port, () => {
            console.log(`server running at port ${port}`)
        })
    })
    .catch((error) => {
        console.log(`server running faile`, error)
    })

