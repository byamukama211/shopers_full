const mysql = require('mysql2/promise');
const twilio = require('twilio');

// 🔐 Twilio credentials
const accountSid = 'YOUR_TWILIO_SID';
const authToken = 'YOUR_TWILIO_AUTH_TOKEN';
const twilioNumber = 'YOUR_TWILIO_PHONE_NUMBER'; // e.g. +15017122661
const client = twilio(accountSid, authToken);

async function sendPendingSMS() {
  const db = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',        // change to your MySQL password
    database: 'your_database' // change to your DB name
  });

  const [rows] = await db.execute("SELECT * FROM pending_sms WHERE status='PENDING'");

  for (const sms of rows) {
    try {
      await client.messages.create({
        body: sms.message,
        from: twilioNumber,
        to: sms.phone
      });

      console.log(`✅ Sent SMS to ${sms.phone}`);
      await db.execute("UPDATE pending_sms SET status='SENT' WHERE id=?", [sms.id]);
    } catch (err) {
      console.error(`❌ Failed to send to ${sms.phone}:`, err.message);
      await db.execute("UPDATE pending_sms SET status='FAILED' WHERE id=?", [sms.id]);
    }
  }

  await db.end();
}

sendPendingSMS();
