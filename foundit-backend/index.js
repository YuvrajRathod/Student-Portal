const express = require('express');
const connectToMongo=require('./db');
const cors=require('cors');
const fileupload=require('express-fileupload');
// Port Number using environmental variables
require('dotenv').config();

const app = express();

// Step-2 Heroku*******
const port=process.env.PORT || 8000;

connectToMongo();

// cloudinary****
app.use(cors());
app.use(fileupload({useTempFiles:true, limits:{fileSize: 10*1024*1024}, abortOnLimit:true}));
app.use((req,res,next)=>{
  res.once('finish',()=>{
    for(const file of Object.values(req.files || {}).flat()){
      if(file.tempFilePath) require('fs').promises.unlink(file.tempFilePath).catch(()=>{});
    }
  });
  next();
});

app.use(express.json());


app.use('/api/auth', require('./routes/auth'));
app.use('/api/item', require('./routes/item'));
app.use("/item-img", express.static(__dirname+'/public/item_images'));
app.use("/user-img", express.static(__dirname+'/public/user_images'));

// step 3: Heroku 
if ( process.env.NODE_ENV === "production"){
  app.use(express.static("foundit-frontend/build"));
  const path = require("path");
  app.get("*", (req, res) => {
      res.sendFile(path.resolve(__dirname, 'foundit-frontend', 'build', 'index.html'));
  })
}

app.listen(port, process.env.BIND_HOST || '127.0.0.1', ()=>{
  console.log(`App is running on the port ${port}`);
})