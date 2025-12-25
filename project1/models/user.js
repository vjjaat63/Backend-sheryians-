const mongoose = require('mongoose');
mongoose.connect("mongodb://127.0.0.1:27017/miniProject1");

const UserSchema = mongoose.Schema({
    username: String,
    name: String,
    age: Number,
    email: String,
    password: String,
    profilePic : {
        type : String,
        default : "default.png"
    },
    posts : [
        {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Post"
        }
    ]
});

module.exports = mongoose.model('User', UserSchema);