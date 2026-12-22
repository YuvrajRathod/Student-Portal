module.exports = (req, res, next) => {
  if (req.account?.role !== 'admin') return res.status(403).json({success:false,message:'Admin access required.'});
  next();
};
