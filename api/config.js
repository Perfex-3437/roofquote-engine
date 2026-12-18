const {loadClient} = require('../lib/config');
module.exports = (req,res) => {
  const id = req.query.id || 'demo';
  const config = loadClient(id) || loadClient('demo');
  if (!config) return res.status(404).json({error:'Tenant not found'});
  const {gumroadLicenseKey, ...publicConfig} = config;
  res.setHeader('Cache-Control','s-maxage=300, stale-while-revalidate=60');
  return res.status(200).json(publicConfig);
};
