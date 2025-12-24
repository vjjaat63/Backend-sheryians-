const express = require('express');
const path = require('path');
const app = express();
const fs = require('fs')
app.use(express.json());
app.use(express.urlencoded({extended : true}));
app.use(express.static(path.join(__dirname,'/public')));

app.set('view engine','ejs');

app.get('/',(req,res)=>{
    
    fs.readdir('./files',(err,file)=>{
        res.render("index",{files: file});
    })
})

app.post('/create',(req,res)=>{
    const name = req.body.task.split(' ').map( (w)=>w.charAt(0).toUpperCase() + w.slice(1)).join('');
    
    fs.writeFile(`./files/${name}.txt`,req.body.details,(err)=>{
        if(err)
            res.send(err.message);
        else 
            res.redirect('/');
    });
});

app.get('/file/:title',(req,res)=>{
    fs.readFile(`./files/${req.params.title}`,'utf-8',(err,data)=>{
        if(err)
            return res.status(404).send('File not found');
        res.render('show',{title : req.params.title,details : data});
    });
})
app.listen(3333);