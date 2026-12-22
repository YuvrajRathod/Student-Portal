const router = require('express').Router();
const fs = require('fs').promises;
const path = require('path');
const {randomUUID} = require('crypto');
const cloud = require('cloudinary').v2;
const Item = require('../models/Item');
const Placement = require('../models/Placement');
const Notes = require('../models/Notes');
const local = process.env.NODE_ENV === 'development' && process.env.LOCAL_MAIL === 'console';
const images = path.join(__dirname,'../public/item_images');
const notes = path.join(__dirname,'../public/notes');
const fail = (res, status, message) => res.status(status).json({success:false,message});
const clean = v => typeof v === 'string' ? v.trim() : '';
const wrap = fn => (req,res) => Promise.resolve(fn(req,res)).catch(err=>{
  console.error('Portal request failed',err.name);
  if (!res.headersSent) fail(res,err.name === 'ValidationError' ? 400 : 500,'Unable to save or load this entry.');
});
router.use(require('../middlewares/fetchuser'));
router.param('id',(req,res,next,id)=>/^[0-9a-f]{24}$/i.test(id) ? next() : fail(res,400,'Invalid entry.'));
async function upload(file){
  if(!file || file.size > 2097152 || !['image/png','image/jpeg'].includes(file.mimetype)) return null;
  const bytes = await fs.readFile(file.tempFilePath);
  const ext = bytes.subarray(0,8).toString('hex') === '89504e470d0a1a0a' ? '.png' :
    bytes.subarray(0,3).toString('hex') === 'ffd8ff' ? '.jpg' : null;
  if(!ext) return null;
  if(!local) {
    const image = await cloud.uploader.upload(file.tempFilePath);
    return {public_id:image.public_id,image_name:image.secure_url};
  }
  const id='local-'+randomUUID()+ext;
  await fs.mkdir(images,{recursive:true});
  await file.mv(path.join(images,id));
  return {public_id:id,image_name:'/item-img/'+id};
}
async function removeImage(item){
  if(/^local-[a-f0-9-]+\.(png|jpg)$/.test(item.public_id)) await fs.rm(path.join(images,item.public_id),{force:true});
  else if(!local) await cloud.uploader.destroy(item.public_id);
}
async function save(req,res){
  const original=req.params.id ? await Item.findById(req.params.id) : null;
  if(req.params.id && !original) return fail(res,404,'Item not found.');
  if(original && String(original.user)!==req.user_id) return fail(res,403,'Only the owner can edit.');
  const {name,status,type,place,description,date}=req.body;
  const row={name:clean(name),status:clean(status),type:clean(type),place:clean(place),
    description:clean(description),date:date ? new Date(date) : original?.date || new Date()};
  if(row.name.length<2 || !['To Buy','To Sell','Lost','Found'].includes(status) || isNaN(row.date))
    return fail(res,400,'Check the name, status and date.');
  if(['Lost','Found'].includes(status) && (!row.type || !row.place)) return fail(res,400,'Enter type and place.');
  const image=await upload(req.files?.image);
  if(!image && (!original || req.files?.image)) return fail(res,400,'Choose a PNG or JPEG up to 2 MB.');
  let saved;
  try {
    saved=original ? await Item.findByIdAndUpdate(original.id,{$set:{...row,...image}},{new:true,runValidators:true})
      : await Item.create({...row,...image,user:req.user_id,user_name:req.account.name});
  } catch(err) {
    if(image) await removeImage(image);
    throw err;
  }
  if(original && image) await removeImage(original).catch(()=>console.warn('Old image cleanup failed'));
  res.json(original ? {success:true,item:saved} : {success:true,savedItem:saved});
}
router.post('/uploaditem',wrap(save));
router.put('/updateItem/:id/:public_id',wrap(save));
router.delete('/deleteItem/:id/:public_id',wrap(async(req,res)=>{
  const item=await Item.findById(req.params.id);
  if(!item) return fail(res,404,'Item not found.');
  if(String(item.user)!==req.user_id && req.account.role!=='admin') return fail(res,403,'Only owner or admin can delete.');
  await Item.deleteOne({_id:item.id});
  await removeImage(item).catch(()=>console.warn('Image cleanup failed'));
  res.json({success:true,item});
}));
router.get('/fetchitems',wrap(async(req,res)=>res.json({success:true,items_list:await Item.find({user:req.user_id})})));
router.get('/getAllItems',wrap(async(req,res)=>res.json({success:true,allitems:await Item.find().sort({_id:-1})})));
for(const [route,Model] of [['getAItem',Item],['fetchPItem',Placement]]){
  router.get('/'+route+'/:id',wrap(async(req,res)=>{
    const item=await Model.findById(req.params.id);
    return item ? res.json({success:true,item}) : fail(res,404,'Entry not found.');
  }));
}
router.post('/addplacementexp',wrap(async(req,res)=>{
  const fields=['company_name','profile','No_students','No_rounds','intern_or_fte','round_exp','date'];
  const row=Object.fromEntries(fields.map(k=>[k,clean(req.body[k])]));
  if(fields.some(k=>!row[k]) || isNaN(Date.parse(row.date)) || !/^\d+$/.test(row.No_students) || !/^[1-9]\d*$/.test(row.No_rounds))
    return fail(res,400,'Check all placement details.');
  const savedItem=await Placement.create({...row,userId:req.user_id,uploader:req.account.name});
  res.json({success:true,savedItem});
}));
router.post('/fetchPlacements',wrap(async(req,res)=>res.json({success:true,allitems:await Placement.find().sort({date:-1})})));
router.post('/addnotes',wrap(async(req,res)=>{
  const file=req.files?.foo, title=clean(req.body.notes_name);
  const ext=path.extname(file?.name || '').toLowerCase();
  if(!file || !title || !['.pdf','.txt','.doc','.docx','.ppt','.pptx','.jpg','.jpeg','.png'].includes(ext))
    return fail(res,400,'Enter a title and choose a document or image.');
  const filename=randomUUID()+ext;
  await fs.mkdir(notes,{recursive:true});
  await file.mv(path.join(notes,filename));
  try {
    const savedNote=await Notes.create({user_id:req.user_id,user_name:req.account.name,notes_name:title,file_name:filename,description:clean(req.body.description)});
    res.json({success:true,savedNote});
  } catch(err) {await fs.rm(path.join(notes,filename),{force:true});throw err;}
}));
router.post('/fetchAllNotes',wrap(async(req,res)=>res.json({success:true,notes:await Notes.find().sort({_id:-1})})));
router.get('/notes/:id',wrap(async(req,res)=>{
  const note=await Notes.findById(req.params.id);
  if(!note) return fail(res,404,'Note not found.');
  res.download(path.join(notes,path.basename(note.file_name)),note.notes_name.replace(/[^\w -]/g,'_')+path.extname(note.file_name));
}));
module.exports=router;
