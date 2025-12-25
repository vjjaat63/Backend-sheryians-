const express = require('express');
const app = express();

const userModel = require('./models/user');
const postModel = require('./models/post');
const bcrypt = require('bcrypt');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const upload = require("./config/multerconfig");
const { fileLoader } = require('ejs');
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.use(express.static('public'));


app.get('/', (req, res) => {
    res.render("index");
});

app.get('/login',(req,res)=>{
    res.render('login');
});

app.post('/login', async(req,res)=>{
    const {email,password} = req.body;

    const user = await userModel.findOne({email});
    if(!user)
        return res.status(400).send("No user with this email !!!");

    // console.log(user);
    const hashed = user.password;
    const isMatch = await bcrypt.compare(password,hashed);

    if(!isMatch)
        return res.status(400).send("Wrong password");

    const token = jwt.sign({email,userId:user._id},"secret");
    res.cookie("token",token);
    res.redirect('/profile');
        
});

app.post('/create',async (req, res) => {

    const { username, name, age, email, password } = req.body;

    let user = await userModel.findOne({email});
    if(user){
       return res.status(500).send("user already exists"); 
    }
    
    bcrypt.genSalt(10,(err,salt)=>{
        bcrypt.hash(password,salt, async(err,hash) => {
            const createdUser = await userModel.create({
                username,
                name,
                age,
                email,
                password : hash
            });

            const token = jwt.sign({email,userId : createdUser._id},"secret"); // here it is only for learning purposes
            res.cookie("token" ,token);
            res.redirect('/post')
        });
    });

});

app.get("/logout",(req,res)=>{
    res.cookie("token","");
    res.redirect("/login")
});

function isLoggedIn(req,res,next){
    const token = req.cookies.token;

    if(!token || token === "")
        return res.redirect("/login");

    const data = jwt.verify(token,"secret");
    req.user = data;
    next();
};

// app.get("/profile",isLoggedIn,async(req,res)=>{
//     const activeuser = await userModel.findOne({email : req.user.email});
//     const posts = await postModel.find({user : activeuser._id});
//     res.render("profile",{user : activeuser,posts});
// });
 
app.get("/profile", isLoggedIn, async (req, res) => {
    const activeuser = await userModel.findOne({ email: req.user.email });
    // console.log(activeuser)
    if(!activeuser)
        return res.redirect('/');
    await activeuser.populate("posts");
    // console.log(activeuser)

    res.render("profile", { user: activeuser });
});

app.get("/post",isLoggedIn,(req,res)=>{
    res.render("post");
});

app.post("/post",isLoggedIn,async(req,res)=>{
    const activeuser = await userModel.findOne({email : req.user.email});
    // console.log(activeuser)
    const post =  await postModel.create({
        content : req.body.content,
        user : activeuser._id,
    });
    activeuser.posts.push(post._id);
    await activeuser.save();
    res.redirect("/profile");
});

app.get('/like/:id',isLoggedIn,async(req,res)=>{
    const post = await postModel.findOne({ _id: req.params.id }) ;
    const userId = req.user.userId;
    
    const index = post.likes.findIndex(id => id.equals(userId));

    if(index==-1)
        post.likes.push(userId);
    else
        post.likes.splice(index,1);

    await post.save();
    console.log(post);
    res.redirect('/profile');

});

app.get("/edit/:postid",isLoggedIn,(req,res)=>{
    res.render("edit",{postid : req.params.postid});
})

app.post("/edit/:postid",isLoggedIn,async(req,res)=>{
    const post = await postModel.findOne({_id : req.params.postid});
    console.log(req.content);
    post.content = req.body.content;
    await post.save();
    res.redirect("/profile");
})

app.get("/delete/:postid",isLoggedIn,async(req,res)=>{
    const post = await postModel.findByIdAndDelete(req.params.postid);
    const user = await userModel.findOne({email : req.user.email});
    const index = user.posts.findIndex(id=> id.equals(req.params.postid));
    user.posts.splice(index,1);

    await user.save();

    res.redirect("/profile");
});

app.get('/profile/upload',(req,res)=>{
    res.render("profileupload");
})

app.post('/upload',isLoggedIn,upload.single("file"),async (req,res)=>{
    const user = await userModel.findOne({email : req.user.email});
    user.profilePic = req.file.filename;
    await user.save();
    res.redirect("/profile");
});
app.listen(3000);