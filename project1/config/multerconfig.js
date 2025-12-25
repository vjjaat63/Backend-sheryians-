const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const storage = multer.diskStorage({
    destination : (req,file,cb)=>{
        cb(null,"./public/images/uploads");
    },
    filename : (req,file,cb)=>{
        const ext = path.extname(file.originalname);
        const name = crypto.randomBytes(12).toString('hex');
        cb(null,name+ext);
    }
});
const upload = multer({storage});


module.exports = upload;