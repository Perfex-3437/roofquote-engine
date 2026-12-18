const {loadClient} = require('../lib/config');
module.exports = async (req,res) => {
  const id = typeof req.query.id === 'string' ? req.query.id : 'demo';
  const config = loadClient(id);
  res.setHeader('Cache-Control','s-maxage=21600, stale-while-revalidate=3600');
  res.setHeader('X-Content-Type-Options','nosniff');
  if (!config) return res.status(404).json({active:false});
  if (config.isDemo === true) return res.status(200).json({active:true});
  if (!process.env.GUMROAD_PRODUCT_ID || !config.gumroadLicenseKey) return res.status(200).json({active:false});
  try {
    const body = new URLSearchParams({product_id:process.env.GUMROAD_PRODUCT_ID,license_key:config.gumroadLicenseKey,increment_uses_count:'false'});
    const response = await fetch('https://api.gumroad.com/v2/licenses/verify',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body});
    const data = await response.json();
    const purchase = data.purchase || {};
    const active = data.success === true && purchase.refunded === false && purchase.chargebacked === false && purchase.subscription_cancelled_at === null && purchase.subscription_failed_at === null;
    return res.status(200).json({active});
  } catch { return res.status(200).json({active:false}); }
};
