const sgMail = require('@sendgrid/mail');

const apiKey = process.env.SENDGRID_API_KEY;

if (apiKey) {
  sgMail.setApiKey(apiKey);
} else {
  console.warn(
    'SENDGRID_API_KEY is not defined. Email features will not work.'
  );
}

/**
 * Send protocol PDF via email
 * @param {string} recipientEmail - Email address to send to
 * @param {Buffer} pdfBuffer - PDF file buffer
 * @param {string} orderNumber - Order number for the subject line
 */
const sendProtocolEmail = async (recipientEmail, pdfBuffer, orderNumber) => {
  if (!apiKey) {
    throw new Error('SENDGRID_API_KEY is not configured');
  }

  const msg = {
    to: recipientEmail,
    from: process.env.SENDGRID_FROM_EMAIL || 'Provtagning@hmbetongprover.se',
    subject: `Betongprovning för ${orderNumber}`,
    text: 'Se bifogad PDF för betongprovningsresultat.',
    attachments: [
      {
        content: pdfBuffer.toString('base64'),
        filename: `${orderNumber}.pdf`,
        type: 'application/pdf',
        disposition: 'attachment',
      },
    ],
  };

  await sgMail.send(msg);
};

/**
 * Send lab protocol PDF via email
 * @param {string} recipientEmail - Email address to send to
 * @param {Buffer} pdfBuffer - PDF file buffer
 * @param {string} orderNumber - Order number for the subject line
 */
const sendLabProtocolEmail = async (recipientEmail, pdfBuffer, orderNumber) => {
  if (!apiKey) {
    throw new Error('SENDGRID_API_KEY is not configured');
  }

  const msg = {
    to: recipientEmail,
    from: `Heidelberg Materials <${process.env.SENDGRID_FROM_EMAIL || 'Provtagning@hmbetongprover.se'}>`,
    subject: `Lab Betongprovning för ${orderNumber}`,
    text: 'Se bifogad PDF för betongprovningsresultat.',
    attachments: [
      {
        content: pdfBuffer.toString('base64'),
        filename: `${orderNumber}-lab.pdf`,
        type: 'application/pdf',
        disposition: 'attachment',
      },
    ],
  };

  await sgMail.send(msg);
};

module.exports = {
  sendProtocolEmail,
  sendLabProtocolEmail,
};
