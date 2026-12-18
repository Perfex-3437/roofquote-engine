const {loadClient} = require('../lib/config');
module.exports = (req,res) => {
  const id = typeof req.query.id === 'string' ? req.query.id : 'demo';
  const config = loadClient(id) || loadClient('demo');
  if (!config) return res.status(404).json({error:'Tenant not found'});
  const publicConfig = {
    id: config.id,
    isDemo: config.isDemo === true,
    name: String(config.name || ''),
    city: String(config.city || ''),
    phone: String(config.phone || ''),
    primaryColor: String(config.primaryColor || '#0f766e'),
    logoUrl: String(config.logoUrl || ''),
    calLink: String(config.calLink || '')
  };
  res.setHeader('Cache-Control','s-maxage=300, stale-while-revalidate=60');
  res.setHeader('X-Content-Type-Options','nosniff');
  return res.status(200).json(publicConfig);
};
