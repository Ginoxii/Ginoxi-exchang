module.exports.ok=(req)=>{const p=process.env.APP_PASSWORD;return p&&req.headers["x-pass"]===p};
