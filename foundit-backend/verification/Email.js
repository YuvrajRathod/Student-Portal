const nodemailer = require('nodemailer');

module.exports = async function sendVerification(link, email) {
  const { SMTP_USER, SMTP_PASS, NODE_ENV, LOCAL_MAIL } = process.env;
  if (NODE_ENV === 'development' && LOCAL_MAIL === 'console') {
    console.info('Local verification only. Open this link on your Mac:', link);
    return 'local';
  }
  if (!SMTP_USER || !SMTP_PASS) throw new Error('Missing SMTP settings');
  const transport = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: SMTP_USER, pass: SMTP_PASS.replace(/\s/g, '') },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000
  });
  const result = await transport.sendMail({
    from: SMTP_USER, to: email, subject: 'Verify your Student Portal account',
    text: 'Verify your email within 30 minutes by opening this link:\n' + link
  });
  if (!result.accepted?.length) throw new Error('Mail rejected');
  return 'smtp';
};
